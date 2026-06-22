import { ReportCard } from "./ReportCard";

/** Renders the suggested next actions as an ordered checklist. */
export function NextActions({ actions }: { actions: string[] }) {
  return (
    <ReportCard
      title="Suggested next actions"
      description="Knock these out to become a stronger applicant."
    >
      <ul className="space-y-3">
        {actions.map((action, i) => (
          <li key={i} className="flex items-start gap-3 text-sm text-slate-700">
            <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border border-accent-300 bg-accent-50 text-[11px] font-bold text-accent-700">
              {i + 1}
            </span>
            <span className="leading-relaxed">{action}</span>
          </li>
        ))}
      </ul>
    </ReportCard>
  );
}
