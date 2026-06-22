/**
 * Generic section card used to frame each part of the report.
 * Provides a consistent title, optional description, optional header action
 * (e.g. a copy button), and a body.
 */
export function ReportCard({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="card">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-navy-900">{title}</h2>
          {description && (
            <p className="mt-1 text-sm text-slate-500">{description}</p>
          )}
        </div>
        {action && <div className="flex-shrink-0">{action}</div>}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

/**
 * Reusable "tag" list for simple string arrays
 * (missing skills, certifications, keywords).
 */
export function TagList({
  items,
  tone = "slate",
}: {
  items: string[];
  tone?: "slate" | "amber" | "accent";
}) {
  const toneClasses: Record<string, string> = {
    slate: "border-slate-200 bg-slate-50 text-slate-700",
    amber: "border-amber-200 bg-amber-50 text-amber-800",
    accent: "border-accent-200 bg-accent-50 text-accent-700",
  };

  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li
          key={item}
          className={`rounded-full border px-3 py-1 text-sm ${toneClasses[tone]}`}
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
