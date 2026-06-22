import { ReportCard } from "./ReportCard";
import { CopyButton } from "./CopyButton";

/** Renders the cover letter draft with a copy action. */
export function CoverLetter({ text }: { text: string }) {
  // Split on blank lines to render paragraphs.
  const paragraphs = text.split("\n\n");

  return (
    <ReportCard
      title="Cover letter draft"
      description="A starting point — personalize the company name and specifics before sending."
      action={<CopyButton text={text} label="Copy letter" />}
    >
      <div className="space-y-3 rounded-lg border border-slate-100 bg-slate-50/60 p-4 text-sm leading-relaxed text-slate-700">
        {paragraphs.map((para, i) => (
          <p key={i} className="whitespace-pre-line">
            {para}
          </p>
        ))}
      </div>
    </ReportCard>
  );
}
