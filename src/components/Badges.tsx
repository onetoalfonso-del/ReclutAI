import { VERDICT_LABEL, type Verdict } from "@/lib/verdict";

export function VerdictBadge({ verdict }: { verdict: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    accepted: { label: VERDICT_LABEL.accepted, cls: "bg-good-soft text-good" },
    pool: { label: VERDICT_LABEL.pool, cls: "bg-warn-soft text-warn" },
    discarded: { label: VERDICT_LABEL.discarded, cls: "bg-critical-soft text-critical" },
    processing: { label: "Procesando…", cls: "bg-accent-soft text-accent" },
    error: { label: "Error", cls: "bg-critical-soft text-critical" },
  };
  const entry = map[verdict] ?? { label: verdict, cls: "bg-line/40 text-ink-soft" };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide ${entry.cls}`}
    >
      {entry.label}
    </span>
  );
}

export function ScorePill({ score }: { score: number | null }) {
  if (score === null) {
    return <span className="font-mono text-sm text-ink-faint tabular-nums">—</span>;
  }
  const cls = score >= 80 ? "text-good" : score >= 50 ? "text-warn" : "text-critical";
  return <span className={`font-mono text-sm font-semibold tabular-nums ${cls}`}>{score}</span>;
}

export type { Verdict };
