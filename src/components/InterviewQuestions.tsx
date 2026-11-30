"use client";

import { useFormStatus } from "react-dom";
import { regenerateInterviewQuestions } from "@/app/actions";
import type { InterviewQuestion } from "@/lib/ai";

const CATEGORY_LABEL: Record<InterviewQuestion["category"], string> = {
  técnica: "Técnica",
  comportamental: "Comportamental",
  experiencia: "Experiencia",
};

const CATEGORY_CLS: Record<InterviewQuestion["category"], string> = {
  técnica: "bg-accent-soft text-accent",
  comportamental: "bg-accent-2-soft text-accent-2",
  experiencia: "bg-good-soft text-good",
};

function parseQuestions(json: string): InterviewQuestion[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function InterviewQuestions({
  descriptorId,
  questionsJson,
}: {
  descriptorId: string;
  questionsJson: string;
}) {
  const questions = parseQuestions(questionsJson);

  return (
    <div className="rounded-lg border border-line bg-paper-raised p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">
            Preguntas para la entrevista
          </p>
          <p className="mt-0.5 text-xs text-ink-faint">
            Generadas por IA en base a los requisitos de este cargo.
          </p>
        </div>
        <form action={regenerateInterviewQuestions}>
          <input type="hidden" name="id" defaultValue={descriptorId} />
          <RegenerateButton hasQuestions={questions.length > 0} />
        </form>
      </div>

      {questions.length === 0 ? (
        <p className="mt-4 text-sm text-ink-faint">
          Aún no hay preguntas generadas para este cargo.
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {questions.map((q, i) => (
            <li key={i} className="flex items-start gap-3">
              <span
                className={`mt-0.5 shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide ${CATEGORY_CLS[q.category] ?? "bg-line/40 text-ink-soft"}`}
              >
                {CATEGORY_LABEL[q.category] ?? q.category}
              </span>
              <span className="text-sm text-ink-soft">{q.text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function RegenerateButton({ hasQuestions }: { hasQuestions: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="shrink-0 rounded-md border border-line px-3 py-1.5 text-xs font-medium text-ink-soft hover:bg-paper disabled:opacity-60"
    >
      {pending ? "Generando…" : hasQuestions ? "Regenerar" : "Generar preguntas"}
    </button>
  );
}
