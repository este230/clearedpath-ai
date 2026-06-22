import type { AnalyzeFormData, JobMatchReport } from "./types";

/**
 * Mocked AI output for the MVP.
 *
 * This stands in for a real LLM call. When you integrate an LLM later,
 * replace `generateMockReport` with a function that POSTs `AnalyzeFormData`
 * to an API route and returns a `JobMatchReport`. The UI does not need to
 * change — it only depends on the `JobMatchReport` shape.
 *
 * The mock lightly personalizes a couple of fields from the user's input so
 * the demo feels responsive, but the bulk of the content is static sample data.
 */

const STATIC_REPORT: Omit<JobMatchReport, "resumeSummary"> = {
  matchScore: 82,
  recommendation: "apply",
  recommendationSummary:
    "Strong overall fit. Your experience covers most core requirements — close two gaps and you are a competitive applicant.",
  missingSkills: [
    "Stakeholder reporting with BI dashboards (Tableau or Power BI)",
    "Formal project management methodology (Agile/Scrum)",
    "Budget forecasting at the program level",
  ],
  requiredCertifications: [
    "PMP (Project Management Professional) — preferred, not required",
    "CompTIA Security+ — required for the security-adjacent duties",
  ],
  keywordsToAdd: [
    "cross-functional leadership",
    "process improvement",
    "risk management",
    "KPI tracking",
    "stakeholder communication",
    "data-driven decision making",
    "operational efficiency",
    "compliance",
  ],
  resumeBullets: [
    {
      category: "Leadership",
      text: "Led cross-functional teams of 8–12 members across operations and logistics, consistently delivering projects on schedule and under budget.",
    },
    {
      category: "Impact",
      text: "Drove a 23% improvement in operational efficiency by redesigning intake workflows and eliminating redundant approval steps.",
    },
    {
      category: "Technical",
      text: "Built and maintained KPI dashboards that gave leadership real-time visibility into throughput, quality, and cost metrics.",
    },
    {
      category: "Communication",
      text: "Presented quarterly performance reviews to senior stakeholders, translating complex operational data into clear, actionable recommendations.",
    },
    {
      category: "Process",
      text: "Standardized recurring procedures into documented playbooks, reducing onboarding time for new team members by 40%.",
    },
    {
      category: "Risk",
      text: "Identified and mitigated supply-chain risks through proactive vendor analysis, preventing an estimated $120K in potential overruns.",
    },
    {
      category: "Collaboration",
      text: "Partnered with finance and compliance teams to align project deliverables with budget constraints and regulatory requirements.",
    },
    {
      category: "Results",
      text: "Managed a $1.2M annual operating budget, closing each fiscal year within 2% of forecast.",
    },
    {
      category: "Initiative",
      text: "Launched a continuous-improvement program that surfaced 30+ employee-driven efficiency ideas in its first six months.",
    },
    {
      category: "Mentorship",
      text: "Coached three team members into promotions by structuring clear development plans and regular feedback loops.",
    },
  ],
  coverLetter:
    "Dear Hiring Manager,\n\n" +
    "I am writing to express my strong interest in the role on your team. With a track record of leading cross-functional initiatives and consistently improving operational performance, I am confident I can deliver meaningful impact from day one.\n\n" +
    "In my previous roles, I led teams responsible for complex, deadline-driven projects, where I improved efficiency by over 20% and managed budgets exceeding seven figures. I pride myself on translating ambiguous goals into clear plans, aligning stakeholders, and following through to measurable results.\n\n" +
    "What draws me to this position is the opportunity to apply my background in process improvement and team leadership to a mission I care about. I am a fast learner, comfortable with data-driven decision making, and eager to close any remaining skill gaps quickly — including pursuing relevant certifications.\n\n" +
    "I would welcome the chance to discuss how my experience aligns with your needs. Thank you for your time and consideration.\n\n" +
    "Sincerely,\n[Your Name]",
  interviewQuestions: [
    {
      question:
        "Tell me about a time you improved a process. What was the situation and what was the measurable outcome?",
      guidance:
        "Use the STAR format. Lead with the metric (e.g. '23% efficiency gain') and be specific about your individual contribution.",
    },
    {
      question:
        "How do you prioritize when you have multiple competing deadlines and limited resources?",
      guidance:
        "Show a repeatable framework (impact vs. effort, stakeholder alignment) rather than a one-off anecdote.",
    },
    {
      question:
        "Describe a conflict within a team you led and how you resolved it.",
      guidance:
        "Emphasize listening, finding shared goals, and the resolution — interviewers want maturity, not blame.",
    },
    {
      question:
        "This role requires Security+. Where are you in that process?",
      guidance:
        "Be honest and proactive: state a concrete timeline for earning any certification you don't yet hold.",
    },
    {
      question: "Why this role, and why now?",
      guidance:
        "Connect your career trajectory to the company's mission. Reference something specific from the job posting.",
    },
  ],
  nextActions: [
    "Add the 8 ATS keywords above to your resume's skills and summary sections.",
    "Begin studying for CompTIA Security+ and add 'in progress' to your resume.",
    "Quantify two more bullet points with concrete numbers before applying.",
    "Tailor your LinkedIn headline to match the target role title.",
    "Request a referral or informational interview with someone on the team.",
  ],
};

/**
 * Build a report from the user's input.
 *
 * NOTE: This is mocked. The only personalization is echoing the target role
 * into the summary so the demo feels connected to the input. Replace this
 * entire function with a real LLM-backed call when ready.
 */
export function generateMockReport(input: AnalyzeFormData): JobMatchReport {
  const role = input.targetRole?.trim() || "the target role";

  const resumeSummary =
    `Results-driven professional targeting ${role}. ` +
    "Proven ability to lead cross-functional teams, improve operational efficiency, and deliver measurable results under tight deadlines. " +
    "Combines hands-on execution with data-driven decision making and a track record of managing budgets and stakeholders at scale.";

  return {
    ...STATIC_REPORT,
    resumeSummary,
  };
}

/** A fully-static fallback report (used if no form data is present). */
export const FALLBACK_REPORT: JobMatchReport = generateMockReport({
  background: "",
  roles: "",
  skills: "",
  certifications: "",
  education: "",
  targetRole: "",
  jobPosting: "",
});
