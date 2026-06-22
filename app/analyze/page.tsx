import type { Metadata } from "next";
import { AnalyzeForm } from "@/components/AnalyzeForm";

export const metadata: Metadata = {
  title: "Analyze a Job — ClearedPath AI",
  description:
    "Paste your background and a job posting to generate a tailored job match report.",
};

/** Form page where the user provides their background and a job posting. */
export default function AnalyzePage() {
  return (
    <div className="container-page py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-navy-900">
            Analyze a job
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Tell us about your background and paste the job posting you&apos;re
            targeting. We&apos;ll generate a structured match report with tailored
            suggestions.
          </p>
        </header>

        <div className="card">
          <AnalyzeForm />
        </div>
      </div>
    </div>
  );
}
