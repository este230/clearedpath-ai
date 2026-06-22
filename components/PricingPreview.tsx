import Link from "next/link";

interface Plan {
  name: string;
  price: string;
  cadence?: string;
  description: string;
  features: string[];
  highlighted?: boolean;
  cta: string;
}

const PLANS: Plan[] = [
  {
    name: "Free",
    price: "$0",
    description: "Try it once, no commitment.",
    features: ["1 job analysis", "Full match report", "Resume bullet suggestions"],
    cta: "Start free",
  },
  {
    name: "Single Report",
    price: "$9",
    description: "One polished report when you need it.",
    features: [
      "1 job match report",
      "Tailored resume + cover letter",
      "Interview prep questions",
    ],
    cta: "Get one report",
  },
  {
    name: "Unlimited",
    price: "$29",
    cadence: "/month",
    description: "For active job seekers.",
    features: [
      "Unlimited reports",
      "Save and compare analyses",
      "Priority processing",
    ],
    highlighted: true,
    cta: "Go unlimited",
  },
  {
    name: "Transition Kit",
    price: "$99",
    description: "Everything for a full career pivot.",
    features: [
      "Unlimited reports",
      "Full transition roadmap",
      "Certification & skill plan",
    ],
    cta: "Get the kit",
  },
];

/** Pricing preview grid shown on the landing page. */
export function PricingPreview() {
  return (
    <section id="pricing" className="bg-slate-50 py-20 sm:py-24">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-navy-900">
            Simple, transparent pricing
          </h2>
          <p className="mt-4 text-lg text-slate-600">
            Start free. Upgrade when you&apos;re ready to apply with confidence.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`flex flex-col rounded-2xl border p-6 shadow-sm transition ${
                plan.highlighted
                  ? "border-accent-500 bg-white ring-2 ring-accent-500"
                  : "border-slate-200 bg-white"
              }`}
            >
              {plan.highlighted && (
                <span className="mb-3 inline-flex w-fit items-center rounded-full bg-accent-50 px-2.5 py-0.5 text-xs font-semibold text-accent-700">
                  Most popular
                </span>
              )}
              <h3 className="text-base font-semibold text-navy-900">
                {plan.name}
              </h3>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-3xl font-bold tracking-tight text-navy-900">
                  {plan.price}
                </span>
                {plan.cadence && (
                  <span className="text-sm font-medium text-slate-500">
                    {plan.cadence}
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm text-slate-600">{plan.description}</p>

              <ul className="mt-5 flex-1 space-y-2.5 text-sm text-slate-600">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <svg
                      className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent-600"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.704 5.29a1 1 0 0 1 .006 1.414l-7.5 7.6a1 1 0 0 1-1.42.006l-3.5-3.5a1 1 0 1 1 1.414-1.414l2.79 2.79 6.796-6.886a1 1 0 0 1 1.414-.006Z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {/* Payment is intentionally NOT wired up in the MVP. */}
              {/* TODO(payments): replace this link with a real checkout flow (e.g. Stripe). */}
              <Link
                href="/analyze"
                className={`mt-6 ${
                  plan.highlighted ? "btn-primary" : "btn-secondary"
                } w-full`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
