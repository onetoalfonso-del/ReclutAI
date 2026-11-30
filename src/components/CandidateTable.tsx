import type { Candidate } from "@prisma/client";
import { deleteCandidate } from "@/app/actions";
import { VerdictBadge, ScorePill } from "@/components/Badges";

const VERDICT_RANK: Record<string, number> = {
  accepted: 0,
  pool: 1,
  processing: 2,
  discarded: 3,
  error: 4,
};

function parseList(json: string | null): string[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CandidateTable({ candidates }: { candidates: Candidate[] }) {
  const sorted = [...candidates].sort((a, b) => {
    const rankDiff = (VERDICT_RANK[a.verdict] ?? 9) - (VERDICT_RANK[b.verdict] ?? 9);
    if (rankDiff !== 0) return rankDiff;
    return (b.score ?? -1) - (a.score ?? -1);
  });

  if (sorted.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-line bg-paper-raised p-8 text-center text-sm text-ink-soft">
        Aún no se han cargado CVs para este cargo.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {sorted.map((c, i) => (
        <CandidateRow key={c.id} candidate={c} rank={i + 1} />
      ))}
    </div>
  );
}

function CandidateRow({ candidate: c, rank }: { candidate: Candidate; rank: number }) {
  const matched = parseList(c.matchedMustHave);
  const missing = parseList(c.missingMustHave);
  const isRanked = c.status === "done";

  return (
    <details className="group rounded-lg border border-line bg-paper-raised open:shadow-sm">
      <summary className="flex cursor-pointer list-none items-center gap-4 px-4 py-3">
        <span className="w-6 shrink-0 text-center font-mono text-xs text-ink-faint tabular-nums">
          {isRanked ? rank : "—"}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink">
            {c.fullName || c.fileName}
          </p>
          <p className="truncate text-xs text-ink-faint">
            {c.email || c.fileName}
            {c.yearsExperience != null && ` · ${c.yearsExperience} años de experiencia`}
          </p>
        </div>
        <div className="hidden shrink-0 sm:block">
          <VerdictBadge verdict={c.verdict} />
        </div>
        <div className="w-10 shrink-0 text-right">
          <ScorePill score={c.score} />
        </div>
        <span className="shrink-0 text-ink-faint transition-transform group-open:rotate-180">
          ▾
        </span>
      </summary>

      <div className="border-t border-line px-4 py-3">
        <div className="mb-2 flex items-center justify-between gap-2 sm:hidden">
          <VerdictBadge verdict={c.verdict} />
        </div>

        {c.status === "error" && (
          <p className="text-sm text-critical">{c.errorMessage ?? "Error al procesar este CV."}</p>
        )}

        {c.status === "processing" && (
          <p className="text-sm text-ink-soft">Procesando con IA…</p>
        )}

        {isRanked && (
          <div className="flex flex-col gap-3">
            {c.reasoning && <p className="text-sm text-ink-soft">{c.reasoning}</p>}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <RequirementList title="Cumple (excluyentes)" items={matched} tone="good" />
              <RequirementList title="No cumple / no verificable" items={missing} tone="critical" />
            </div>
          </div>
        )}

        <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
          <span className="font-mono text-[11px] text-ink-faint">{c.fileName}</span>
          <div className="flex items-center gap-3">
            {c.filePath && (
              <a
                href={`/api/candidates/${c.id}/file`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-accent hover:text-accent-strong"
              >
                Ver CV original
              </a>
            )}
            <form action={deleteCandidate}>
              <input type="hidden" name="id" defaultValue={c.id} />
              <input type="hidden" name="jobDescriptorId" defaultValue={c.jobDescriptorId} />
              <button type="submit" className="text-xs text-ink-faint hover:text-critical">
                Quitar
              </button>
            </form>
          </div>
        </div>
      </div>
    </details>
  );
}

function RequirementList({
  title,
  items,
  tone,
}: {
  title: string;
  items: string[];
  tone: "good" | "critical";
}) {
  if (items.length === 0) return null;
  return (
    <div>
      <p className={`text-[11px] font-semibold uppercase tracking-wide ${tone === "good" ? "text-good" : "text-critical"}`}>
        {title}
      </p>
      <ul className="mt-1 flex flex-col gap-0.5">
        {items.map((item, i) => (
          <li key={i} className="text-xs text-ink-soft">
            · {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
