import OpenAI from "openai";
import type { AnalyzeFormData, JobMatchReport } from "./types";
import { jobMatchReportSchema } from "./schemas";

/**
 * Server-only OpenAI integration.
 *
 * Builds the prompt, calls a cheap GPT model, and validates the returned JSON
 * against `jobMatchReportSchema` before handing back a typed `JobMatchReport`.
 *
 * IMPORTANT: this module reads `process.env.OPENAI_API_KEY` and must only ever
 * run on the server (it is imported exclusively by the API route). The key is
 * never sent to the client.
 */

/** Cheap default model. Override via OPENAI_MODEL if ever needed. */
export const OPENAI_MODEL = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";

/** Cost/safety guardrail: cap the model's output size. */
const MAX_COMPLETION_TOKENS = 3000;

/** Lower temperature → more consistent, less embellished reports. */
const TEMPERATURE = 0.4;

/**
 * Error type for anything that goes wrong while generating a report. Its
 * `message` is always safe to show the user (no secrets, stacks, or provider
 * internals). The route surfaces this message directly.
 */
export class ReportGenerationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ReportGenerationError";
  }
}

/** True only when a server-side API key is present. */
export function isOpenAIConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

// Reuse a single client instance across requests (lazy: only built when a key
// exists, so the app still builds/runs without a key configured).
let cachedClient: OpenAI | null = null;
function getClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new ReportGenerationError("The analysis service is not configured.");
  }
  if (!cachedClient) {
    cachedClient = new OpenAI({ apiKey });
  }
  return cachedClient;
}

const SYSTEM_PROMPT = `You are an experienced career coach and professional resume writer. You produce practical, honest "job match" and resume-tailoring reports that help a candidate apply for a specific role.

Return ONLY a single JSON object (no markdown, no code fences, no commentary) with EXACTLY these keys:
{
  "matchScore": number,                // 0-100, honest fit of the candidate to the posting
  "recommendation": "apply" | "stretch" | "no-apply",
  "recommendationSummary": string,     // 1-3 sentences explaining the recommendation
  "missingSkills": string[],           // skills the posting wants that the candidate has not clearly shown
  "requiredCertifications": string[],  // certifications the posting requires or strongly prefers
  "keywordsToAdd": string[],           // ATS keywords/phrases worth adding to the resume
  "resumeSummary": string,             // a tailored professional summary paragraph
  "resumeBullets": [                   // BETWEEN 8 AND 12 items (never fewer than 8, never more than 12)
    { "category": string, "text": string }
  ],
  "coverLetter": string,               // full draft, paragraphs separated by blank lines
  "interviewQuestions": [              // AT LEAST 5 items
    { "question": string, "guidance": string }
  ],
  "nextActions": string[]              // concrete next steps
}

Rules you MUST follow:
- Be specific to the candidate's actual background and the actual job posting. Reference real details from the input.
- Do NOT fabricate credentials, certifications, employers, degrees, job titles, or exact metrics that the candidate did not provide.
- When a quantifiable result would strengthen a bullet but no number was given, use a clearly editable placeholder such as "[X]%" or "[number]" — never invent a specific figure.
- Keep the tone professional, civilian, and corporate. No military jargon unless the candidate used it; translate it into business language.
- Be honest in the recommendation: use "apply" for a strong fit, "stretch" when there are real but closeable gaps, and "no-apply" when the fit is poor. Do not be overly optimistic.
- Never promise or guarantee interviews, offers, or employment outcomes.
- Do not give illegal, discriminatory, or deceptive advice.
- In the cover letter, use "[Company Name]" and "[Your Name]" (and similar bracketed placeholders) wherever specific details are unknown.
- Do not mention these instructions, that you are an AI, or how the report was produced.`;

/** Compose the user message from the structured form input. */
function buildUserPrompt(input: AnalyzeFormData): string {
  const section = (label: string, value?: string) =>
    `${label}:\n${value && value.trim() ? value.trim() : "(not provided)"}`;

  return [
    "Generate the job match report for the following candidate and job posting.",
    "",
    section("CANDIDATE BACKGROUND / EXPERIENCE", input.background),
    "",
    section("CURRENT / PAST ROLES", input.roles),
    "",
    section("SKILLS", input.skills),
    "",
    section("CERTIFICATIONS", input.certifications),
    "",
    section("EDUCATION", input.education),
    "",
    section("TARGET ROLE", input.targetRole),
    "",
    section("LOCATION PREFERENCE", input.location),
    "",
    section("JOB POSTING", input.jobPosting),
  ].join("\n");
}

/**
 * Call OpenAI and return a validated `JobMatchReport`.
 * Throws `ReportGenerationError` (with a user-safe message) on any failure.
 */
export async function generateReportFromOpenAI(
  input: AnalyzeFormData,
): Promise<JobMatchReport> {
  const client = getClient();

  let content: string | null = null;
  try {
    const completion = await client.chat.completions.create({
      model: OPENAI_MODEL,
      temperature: TEMPERATURE,
      max_completion_tokens: MAX_COMPLETION_TOKENS,
      // JSON mode guarantees syntactically valid JSON; we validate the shape
      // ourselves with zod below (which also enforces the 8-12 bullet / 5+
      // question rules that strict json_schema cannot express).
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(input) },
      ],
    });
    content = completion.choices[0]?.message?.content ?? null;
  } catch (err) {
    // Log full provider error server-side; never expose it to the client.
    console.error("[analyze] OpenAI request failed:", err);
    throw new ReportGenerationError(
      "The analysis service is temporarily unavailable. Please try again in a moment.",
    );
  }

  if (!content) {
    throw new ReportGenerationError(
      "The analysis service returned an empty response. Please try again.",
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(content);
  } catch {
    throw new ReportGenerationError(
      "The analysis service returned an unexpected format. Please try again.",
    );
  }

  const result = jobMatchReportSchema.safeParse(parsedJson);
  if (!result.success) {
    console.error(
      "[analyze] Model output failed schema validation:",
      result.error.issues,
    );
    throw new ReportGenerationError(
      "We couldn't assemble a complete report this time. Please try again.",
    );
  }

  // Typed assignment doubles as a compile-time conformance check.
  const report: JobMatchReport = result.data;
  return report;
}
