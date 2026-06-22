import { z } from "zod";

/**
 * Runtime validation schemas (zod) for ClearedPath AI.
 *
 * - `analyzeFormSchema` validates and length-limits the user's form input on
 *   the server before it ever reaches the model.
 * - `jobMatchReportSchema` validates the JSON the model returns, so a
 *   malformed/incomplete response is caught before it reaches the UI.
 *
 * The canonical TypeScript types live in `lib/types.ts`. Conformance between
 * these schemas and those types is enforced at the use sites — the API route
 * passes the parsed input to functions typed as `AnalyzeFormData`, and
 * `lib/openaiReport.ts` assigns the parsed output to a `JobMatchReport` — so a
 * structural drift fails the build.
 */

/** Per-field maximum input lengths (characters). */
export const FIELD_LIMITS = {
  background: 8000,
  roles: 4000,
  skills: 4000,
  certifications: 2000,
  education: 2000,
  targetRole: 200,
  location: 200,
  jobPosting: 15000,
} as const;

const tooLong = (field: string, max: number) =>
  `${field} is too long (maximum ${max.toLocaleString()} characters).`;

/**
 * Input schema. Required fields: background, skills, targetRole, jobPosting.
 * Optional fields default to an empty string (location may be omitted).
 * Values are trimmed so whitespace-only input counts as empty.
 */
export const analyzeFormSchema = z.object({
  background: z
    .string()
    .trim()
    .min(1, "Background / experience is required.")
    .max(FIELD_LIMITS.background, tooLong("Background", FIELD_LIMITS.background)),
  roles: z
    .string()
    .trim()
    .max(FIELD_LIMITS.roles, tooLong("Roles", FIELD_LIMITS.roles))
    .default(""),
  skills: z
    .string()
    .trim()
    .min(1, "Please list at least a few skills.")
    .max(FIELD_LIMITS.skills, tooLong("Skills", FIELD_LIMITS.skills)),
  certifications: z
    .string()
    .trim()
    .max(FIELD_LIMITS.certifications, tooLong("Certifications", FIELD_LIMITS.certifications))
    .default(""),
  education: z
    .string()
    .trim()
    .max(FIELD_LIMITS.education, tooLong("Education", FIELD_LIMITS.education))
    .default(""),
  targetRole: z
    .string()
    .trim()
    .min(1, "Target role is required.")
    .max(FIELD_LIMITS.targetRole, tooLong("Target role", FIELD_LIMITS.targetRole)),
  location: z
    .string()
    .trim()
    .max(FIELD_LIMITS.location, tooLong("Location", FIELD_LIMITS.location))
    .optional(),
  jobPosting: z
    .string()
    .trim()
    .min(1, "Please paste the job posting.")
    .max(FIELD_LIMITS.jobPosting, tooLong("Job posting", FIELD_LIMITS.jobPosting)),
});

const resumeBulletSchema = z.object({
  category: z.string().min(1),
  text: z.string().min(1),
});

const interviewQuestionSchema = z.object({
  question: z.string().min(1),
  guidance: z.string().min(1),
});

/** Output schema. Enforces the structural rules the model must satisfy. */
export const jobMatchReportSchema = z.object({
  matchScore: z.number().min(0).max(100),
  recommendation: z.enum(["apply", "stretch", "no-apply"]),
  recommendationSummary: z.string().min(1),
  missingSkills: z.array(z.string()),
  requiredCertifications: z.array(z.string()),
  keywordsToAdd: z.array(z.string()),
  resumeSummary: z.string().min(1),
  resumeBullets: z.array(resumeBulletSchema).min(8).max(12),
  coverLetter: z.string().min(1),
  interviewQuestions: z.array(interviewQuestionSchema).min(5),
  nextActions: z.array(z.string()).min(1),
});

/**
 * Collapse a ZodError into a `{ field: message }` map (first error per field).
 * Used by the API route to return friendly per-field 400 errors.
 */
export function formatFieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !(key in out)) {
      out[key] = issue.message;
    }
  }
  return out;
}
