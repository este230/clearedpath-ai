import { NextRequest, NextResponse } from "next/server";
import type { JobMatchReport } from "@/lib/types";
import { analyzeFormSchema, formatFieldErrors } from "@/lib/schemas";
import {
  generateReportFromOpenAI,
  isOpenAIConfigured,
  ReportGenerationError,
} from "@/lib/openaiReport";
import { generateMockReport } from "@/lib/mockReport";

// The OpenAI SDK and process.env require the Node.js runtime (not Edge).
export const runtime = "nodejs";
// This endpoint must never be statically cached.
export const dynamic = "force-dynamic";

/**
 * POST /api/analyze
 *
 * Accepts `AnalyzeFormData`, validates + length-limits it server-side, then
 * returns a `JobMatchReport` (200). On bad input returns 400 with field-level
 * messages. On provider/processing failure returns a safe 5xx error.
 *
 * Security: the OpenAI key is read only on the server (see lib/openaiReport.ts)
 * and is never included in any response.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  const rateLimit = checkRateLimit(request);
  if (!rateLimit.allowed) {
    return withRateLimitHeaders(
      NextResponse.json(
        { error: "Too many analysis requests. Please try again shortly." },
        {
          status: 429,
          headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
        },
      ),
      rateLimit,
    );
  }

  const billing = checkBillingAccess(request);
  if (!billing.allowed) {
    return withRateLimitHeaders(
      NextResponse.json(
        {
          error:
            "You have used your free analysis. Choose a paid plan to keep generating reports.",
        },
        { status: 402 },
      ),
      rateLimit,
    );
  }

  // 1. Parse the JSON body safely.
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  // 2. Validate input and enforce length limits.
  const parsed = analyzeFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please fix the highlighted fields and try again.",
        fieldErrors: formatFieldErrors(parsed.error),
      },
      { status: 400 },
    );
  }

  const input = parsed.data;

  // 3. Generate the report (real model when configured, mock otherwise).
  try {
    if (isOpenAIConfigured()) {
      const report = await generateReportFromOpenAI(input);
      return finalizeSuccessfulResponse(
        report,
        "openai",
        billing,
        rateLimit,
      );
    }

    // --- Development fallback ---
    // No OPENAI_API_KEY configured. Return a mock report so the app stays
    // usable locally. This is surfaced in SERVER LOGS ONLY; the UI renders the
    // mock exactly like a real report (no user-facing "this is fake" marker).
    console.warn(
      "[analyze] OPENAI_API_KEY is not set — returning a MOCK report (development fallback). Set OPENAI_API_KEY in .env.local to enable real analysis.",
    );
    const report: JobMatchReport = generateMockReport(input);
    return finalizeSuccessfulResponse(report, "mock", billing, rateLimit);
  } catch (err) {
    // Safe errors carry a user-friendly message; anything else is generic.
    if (err instanceof ReportGenerationError) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    console.error("[analyze] Unexpected error:", err);
    return NextResponse.json(
      {
        error:
          "Something went wrong while generating your report. Please try again.",
      },
      { status: 500 },
    );
  }
}

/** Reject non-POST methods with a clear 405. */
export function GET(): NextResponse {
  return NextResponse.json(
    { error: "Method not allowed. Use POST." },
    { status: 405 },
  );
}


type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
};

type BillingResult = {
  allowed: boolean;
  shouldIncrementFreeUsage: boolean;
  freeUsageCount: number;
};

const RATE_LIMIT_WINDOW_MS = parsePositiveInteger(
  process.env.ANALYZE_RATE_LIMIT_WINDOW_SECONDS,
  10 * 60,
) * 1000;
const RATE_LIMIT_MAX_REQUESTS = parsePositiveInteger(
  process.env.ANALYZE_RATE_LIMIT_MAX_REQUESTS,
  5,
);
const FREE_ANALYSIS_LIMIT = parsePositiveInteger(
  process.env.ANALYZE_FREE_LIMIT,
  1,
);
const FREE_USAGE_COOKIE = "cp_free_analyses";

const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(request: NextRequest): RateLimitResult {
  const now = Date.now();
  const key = getClientIp(request);
  const existing = rateLimitBuckets.get(key);

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + RATE_LIMIT_WINDOW_MS;
    rateLimitBuckets.set(key, { count: 1, resetAt });
    return {
      allowed: true,
      limit: RATE_LIMIT_MAX_REQUESTS,
      remaining: RATE_LIMIT_MAX_REQUESTS - 1,
      resetAt,
      retryAfterSeconds: 0,
    };
  }

  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    return {
      allowed: false,
      limit: RATE_LIMIT_MAX_REQUESTS,
      remaining: 0,
      resetAt: existing.resetAt,
      retryAfterSeconds: secondsUntil(existing.resetAt, now),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    limit: RATE_LIMIT_MAX_REQUESTS,
    remaining: Math.max(RATE_LIMIT_MAX_REQUESTS - existing.count, 0),
    resetAt: existing.resetAt,
    retryAfterSeconds: 0,
  };
}

function checkBillingAccess(request: NextRequest): BillingResult {
  if (process.env.ANALYZE_BILLING_ENFORCEMENT === "off") {
    return { allowed: true, shouldIncrementFreeUsage: false, freeUsageCount: 0 };
  }

  if (hasPaidAccess(request)) {
    return { allowed: true, shouldIncrementFreeUsage: false, freeUsageCount: 0 };
  }

  const freeUsageCount = parseNonNegativeInteger(
    request.cookies.get(FREE_USAGE_COOKIE)?.value,
  );

  return {
    allowed: freeUsageCount < FREE_ANALYSIS_LIMIT,
    shouldIncrementFreeUsage: true,
    freeUsageCount,
  };
}

function finalizeSuccessfulResponse(
  report: JobMatchReport,
  source: "mock" | "openai",
  billing: BillingResult,
  rateLimit: RateLimitResult,
): NextResponse {
  const response = withRateLimitHeaders(
    NextResponse.json(report, {
      status: 200,
      headers: { "X-Report-Source": source },
    }),
    rateLimit,
  );

  if (billing.shouldIncrementFreeUsage) {
    response.cookies.set(FREE_USAGE_COOKIE, String(billing.freeUsageCount + 1), {
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    });
  }

  return response;
}

function withRateLimitHeaders(
  response: NextResponse,
  result: RateLimitResult,
): NextResponse {
  response.headers.set("X-RateLimit-Limit", String(result.limit));
  response.headers.set("X-RateLimit-Remaining", String(result.remaining));
  response.headers.set("X-RateLimit-Reset", String(Math.ceil(result.resetAt / 1000)));
  return response;
}

function hasPaidAccess(request: NextRequest): boolean {
  const token = process.env.ANALYZE_PAID_ACCESS_TOKEN?.trim();
  if (!token) return false;

  const authorization = request.headers.get("authorization");
  const bearerToken = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length).trim()
    : undefined;
  const headerToken = request.headers.get("x-clearedpath-access-token")?.trim();

  return bearerToken === token || headerToken === token;
}

function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }

  return request.headers.get("x-real-ip")?.trim() || "local";
}

function secondsUntil(timestamp: number, now = Date.now()): number {
  return Math.max(Math.ceil((timestamp - now) / 1000), 1);
}

function parsePositiveInteger(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseNonNegativeInteger(value: string | undefined): number {
  if (!value) return 0;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}
