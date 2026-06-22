import type { InterviewQuestion } from "@/lib/types";
import { ReportCard } from "./ReportCard";

/** Renders likely interview questions with guidance for each. */
export function InterviewQuestions({
  questions,
}: {
  questions: InterviewQuestion[];
}) {
  return (
    <ReportCard
      title="Likely interview questions"
      description="Prepare answers to these before your interview."
    >
      <ol className="space-y-4">
        {questions.map((q, i) => (
          <li key={i} className="rounded-lg border border-slate-100 p-4">
            <p className="flex gap-2 text-sm font-semibold text-navy-900">
              <span className="text-accent-600">{i + 1}.</span>
              {q.question}
            </p>
            <p className="mt-2 pl-5 text-sm text-slate-600">
              <span className="font-medium text-slate-500">How to approach: </span>
              {q.guidance}
            </p>
          </li>
        ))}
      </ol>
    </ReportCard>
  );
}
