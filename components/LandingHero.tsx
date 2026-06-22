import Link from "next/link";

/** Hero section for the landing page: product name, tagline, explanation, CTA. */
export function LandingHero() {
  return (
    <section className="relative overflow-hidden bg-navy-950">
      {/* Subtle background accent */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(31,165,131,0.15),transparent)]"
      />
      <div className="container-page relative py-20 sm:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full border border-navy-700 bg-navy-900/60 px-3 py-1 text-xs font-medium text-accent-300">
            AI-assisted job application toolkit
          </span>

          <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Turn your experience into a stronger job application.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">
            ClearedPath AI reads your background and a job posting, then returns a
            structured match report — a fit score, the skills you&apos;re missing,
            tailored resume bullets, a cover letter draft, and the exact next steps
            to become a competitive applicant.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/analyze" className="btn-primary w-full sm:w-auto">
              Analyze a Job
            </Link>
            <Link
              href="/#how-it-works"
              className="text-sm font-semibold text-slate-300 transition hover:text-white"
            >
              See how it works →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
