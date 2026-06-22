import type { ResumeBullet } from "@/lib/types";
import { ReportCard } from "./ReportCard";
import { CopyButton } from "./CopyButton";

/** Renders the tailored resume bullets with a "copy all" action. */
export function ResumeBullets({ bullets }: { bullets: ResumeBullet[] }) {
  // Plain-text version for the clipboard (one bullet per line).
  const copyText = bullets.map((b) => `• ${b.text}`).join("\n");

  return (
    <ReportCard
      title="Tailored resume bullets"
      description={`${bullets.length} achievement-focused bullets you can paste into your resume.`}
      action={<CopyButton text={copyText} label="Copy bullets" />}
    >
      <ul className="space-y-3">
        {bullets.map((bullet, i) => (
          <li
            key={i}
            className="flex gap-3 rounded-lg border border-slate-100 bg-slate-50/60 p-3"
          >
            <span className="mt-0.5 inline-flex h-fit items-center rounded bg-navy-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-navy-700">
              {bullet.category}
            </span>
            <p className="text-sm leading-relaxed text-slate-700">
              {bullet.text}
            </p>
          </li>
        ))}
      </ul>
    </ReportCard>
  );
}
