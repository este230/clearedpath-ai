import { LandingHero } from "@/components/LandingHero";
import { PricingPreview } from "@/components/PricingPreview";

const STEPS = [
  {
    title: "Paste your background",
    body: "Add your experience, roles, skills, certifications, and education — no resume formatting required.",
  },
  {
    title: "Drop in the job posting",
    body: "Paste the full job description for the role you're targeting.",
  },
  {
    title: "Get your match report",
    body: "Receive a fit score, gap analysis, tailored resume bullets, a cover letter draft, and clear next steps.",
  },
];

/** Landing / marketing page. */
export default function HomePage() {
  return (
    <>
      <LandingHero />

      {/* How it works */}
      <section id="how-it-works" className="bg-white py-20 sm:py-24">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-navy-900">
              How it works
            </h2>
            <p className="mt-4 text-lg text-slate-600">
              Three steps from raw experience to a stronger application.
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <div key={step.title} className="card">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-900 text-base font-bold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-5 text-lg font-semibold text-navy-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PricingPreview />
    </>
  );
}
