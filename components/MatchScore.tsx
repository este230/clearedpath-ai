/** Circular match-score gauge (0–100). */
export function MatchScore({ score }: { score: number }) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  // Color the ring by score band.
  const ringColor =
    clamped >= 75
      ? "text-accent-500"
      : clamped >= 50
        ? "text-amber-500"
        : "text-red-500";

  const band =
    clamped >= 75 ? "Strong match" : clamped >= 50 ? "Moderate match" : "Low match";

  return (
    <div className="flex items-center gap-6">
      <div className="relative h-32 w-32 flex-shrink-0">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="10"
            className="text-slate-200"
          />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={ringColor}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-navy-900">{clamped}</span>
          <span className="text-xs font-medium text-slate-400">/ 100</span>
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-slate-500">Match score</p>
        <p className="mt-1 text-xl font-semibold text-navy-900">{band}</p>
        <p className="mt-1 max-w-sm text-sm text-slate-600">
          Based on how well your background aligns with the posting&apos;s
          requirements and keywords.
        </p>
      </div>
    </div>
  );
}
