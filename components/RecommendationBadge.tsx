import type { Recommendation } from "@/lib/types";

const CONFIG: Record<
  Recommendation,
  { label: string; classes: string; dot: string }
> = {
  apply: {
    label: "Apply",
    classes: "border-accent-200 bg-accent-50 text-accent-700",
    dot: "bg-accent-500",
  },
  stretch: {
    label: "Stretch — apply with prep",
    classes: "border-amber-200 bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
  },
  "no-apply": {
    label: "Hold off for now",
    classes: "border-red-200 bg-red-50 text-red-700",
    dot: "bg-red-500",
  },
};

/** Pill badge expressing the apply / no-apply recommendation. */
export function RecommendationBadge({
  recommendation,
  summary,
}: {
  recommendation: Recommendation;
  summary?: string;
}) {
  const cfg = CONFIG[recommendation];
  return (
    <div>
      <span
        className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold ${cfg.classes}`}
      >
        <span className={`h-2 w-2 rounded-full ${cfg.dot}`} />
        {cfg.label}
      </span>
      {summary && <p className="mt-3 text-sm text-slate-600">{summary}</p>}
    </div>
  );
}
