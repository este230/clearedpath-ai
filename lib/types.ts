/**
 * Shared TypeScript types for ClearedPath AI.
 *
 * `AnalyzeFormData` describes the raw input the user provides on /analyze.
 * `JobMatchReport` describes the structured output rendered on /results.
 *
 * When a real LLM is wired in later, the API route should accept
 * `AnalyzeFormData` and return a `JobMatchReport` so the UI stays unchanged.
 */

export interface AnalyzeFormData {
  background: string;
  roles: string;
  skills: string;
  certifications: string;
  education: string;
  targetRole: string;
  /** Optional — user may leave location preference blank. */
  location?: string;
  jobPosting: string;
}

/** A single resume bullet suggestion. */
export interface ResumeBullet {
  /** Short label/category, e.g. "Leadership", "Impact", "Technical". */
  category: string;
  /** The full bullet text the user can drop into a resume. */
  text: string;
}

/** A suggested interview question plus guidance on how to approach it. */
export interface InterviewQuestion {
  question: string;
  /** Why this is likely to be asked / how to frame the answer. */
  guidance: string;
}

/** Apply recommendation verdict. */
export type Recommendation = "apply" | "stretch" | "no-apply";

/** The full structured report shown on /results. */
export interface JobMatchReport {
  /** 0–100 match score. */
  matchScore: number;
  recommendation: Recommendation;
  /** One-line summary explaining the recommendation. */
  recommendationSummary: string;
  /** Skills present in the posting but missing/weak in the user's background. */
  missingSkills: string[];
  /** Certifications the posting requires or strongly prefers. */
  requiredCertifications: string[];
  /** ATS / keyword phrases worth adding to the resume. */
  keywordsToAdd: string[];
  /** Tailored professional summary paragraph. */
  resumeSummary: string;
  /** 8–12 tailored resume bullets. */
  resumeBullets: ResumeBullet[];
  /** Full cover letter draft (plain text, newline-separated paragraphs). */
  coverLetter: string;
  /** Likely interview questions with guidance. */
  interviewQuestions: InterviewQuestion[];
  /** Concrete next actions the candidate should take. */
  nextActions: string[];
}
