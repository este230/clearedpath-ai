import { NextResponse } from "next/server";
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
export async function POST(request: Request): Promise<NextResponse> {
  // --- Abuse / cost controls (PLACEHOLDERS for a public launch) ---
  // TODO(rate-limit): enforce a per-IP / per-session rate limit here before
  //   doing any work (e.g. an in-memory token bucket for dev, or Upstash
  //   Ratelimit in production) so this endpoint can't be used to burn tokens.
  // TODO(billing): enforce free-tier usage limits / require a paid plan here.
  //   No auth or payments exist yet (MVP), so the endpoint is currently open.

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
      return NextResponse.json(report, {
        status: 200,
        headers: { "X-Report-Source": "openai" },
      });
    }

    // --- Development fallback ---
    // No OPENAI_API_KEY configured. Return a mock report so the app stays
    // usable locally. This is surfaced in SERVER LOGS ONLY; the UI renders the
    // mock exactly like a real report (no user-facing "this is fake" marker).
    console.warn(
      "[analyze] OPENAI_API_KEY is not set — returning a MOCK report (development fallback). Set OPENAI_API_KEY in .env.local to enable real analysis.",
    );
    const report: JobMatchReport = generateMockReport(input);
    return NextResponse.json(report, {
      status: 200,
      headers: { "X-Report-Source": "mock" },
    });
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
