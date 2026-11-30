const SEGMENT_CLS: Record<string, string> = {
  accepted: "bg-good",
  pool: "bg-warn",
  discarded: "bg-critical",
  error: "bg-ink-faint",
};

const SEGMENT_LABEL: Record<string, string> = {
  accepted: "Preseleccionados",
  pool: "Talent pool",
  discarded: "Descartados",
  error: "Con error",
};

export function StatusBar({
  segments,
}: {
  segments: { key: "accepted" | "pool" | "discarded" | "error"; count: number }[];
}) {
  const present = segments.filter((s) => s.count > 0);
  const total = present.reduce((sum, s) => sum + s.count, 0);

  if (total === 0) {
    return <p className="text-xs text-ink-faint">Sin CVs procesados todavía.</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-2 gap-[2px] overflow-hidden rounded-full bg-line/40">
        {present.map((s) => (
          <div
            key={s.key}
            className={SEGMENT_CLS[s.key] ?? "bg-line"}
            style={{ flexGrow: s.count, flexBasis: 0 }}
            title={`${SEGMENT_LABEL[s.key] ?? s.key}: ${s.count}`}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {present.map((s) => (
          <span
            key={s.key}
            className="inline-flex items-center gap-1.5 text-[11px] text-ink-faint"
          >
            <span className={`h-1.5 w-1.5 rounded-full ${SEGMENT_CLS[s.key] ?? "bg-line"}`} />
            {SEGMENT_LABEL[s.key] ?? s.key}{" "}
            <span className="font-mono tabular-nums text-ink-soft">{s.count}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
