import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { StatusBar } from "@/components/StatusBar";
import { ActivityPieChart } from "@/components/ActivityPieChart";
import type { ActivityType } from "@/lib/activity";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const descriptors = await prisma.jobDescriptor.findMany({
    orderBy: { createdAt: "desc" },
    include: { candidates: true },
  });

  const totalCvs = descriptors.reduce((sum, d) => sum + d.candidates.length, 0);
  const totalAccepted = descriptors.reduce(
    (sum, d) => sum + d.candidates.filter((c) => c.verdict === "accepted").length,
    0
  );
  // Estimación conservadora: ~10 minutos de lectura manual por CV que la IA reemplaza.
  const hoursSaved = Math.round((totalCvs * 10) / 60);

  const activityGroups = await prisma.activityLog.groupBy({
    by: ["type"],
    _count: { type: true },
  });
  const activityCounts = Object.fromEntries(
    activityGroups.map((g) => [g.type, g._count.type])
  ) as Partial<Record<ActivityType, number>>;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <span className="font-mono text-xs uppercase tracking-wider text-accent">Dashboard</span>
        <h1 className="mt-1 text-2xl font-semibold text-ink">Resultados por descriptor de cargo</h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-soft">
          Cada tarjeta resume el estado de una búsqueda: cuántos CVs se procesaron, cuántos
          candidatos preseleccionó la IA y el mejor puntaje encontrado.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <KpiTile label="Descriptores activos" value={descriptors.length} />
        <KpiTile label="CVs procesados" value={totalCvs} />
        <KpiTile label="Preseleccionados" value={totalAccepted} tone="good" />
        <KpiTile
          label="Horas estimadas ahorradas"
          value={hoursSaved}
          tone="accent"
          hint="vs. lectura manual, ~10 min/CV"
        />
      </div>

      <div className="rounded-lg border border-line bg-paper-raised p-5">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-ink-faint">
          Procesos por tipo
        </h2>
        <ActivityPieChart counts={activityCounts} />
        <p className="mt-4 text-xs text-ink-faint">
          Toca un segmento o su leyenda para ver ese tipo de proceso en el historial.
        </p>
      </div>

      {descriptors.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line bg-paper-raised p-10 text-center">
          <p className="text-sm text-ink-soft">Todavía no hay descriptores de cargo.</p>
          <Link
            href="/descriptores/nuevo"
            className="mt-3 inline-block rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-strong"
          >
            Crear el primero
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {descriptors.map((d) => {
            const total = d.candidates.length;
            const accepted = d.candidates.filter((c) => c.verdict === "accepted").length;
            const pool = d.candidates.filter((c) => c.verdict === "pool").length;
            const discarded = d.candidates.filter((c) => c.verdict === "discarded").length;
            const errored = d.candidates.filter((c) => c.status === "error").length;
            const processing = d.candidates.filter((c) => c.status === "processing").length;
            const topScore = d.candidates.reduce(
              (max, c) => (c.score !== null && c.score > max ? c.score : max),
              0
            );

            return (
              <Link
                key={d.id}
                href={`/descriptores/${d.id}`}
                className="group flex flex-col gap-4 rounded-lg border border-line bg-paper-raised p-5 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-semibold text-ink group-hover:text-accent-strong">{d.title}</h2>
                    {d.department && (
                      <p className="mt-0.5 text-xs text-ink-faint">{d.department}</p>
                    )}
                  </div>
                  {processing > 0 && (
                    <span className="rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-accent">
                      {processing} en curso
                    </span>
                  )}
                </div>

                <StatusBar
                  segments={[
                    { key: "accepted", count: accepted },
                    { key: "pool", count: pool },
                    { key: "discarded", count: discarded },
                    { key: "error", count: errored },
                  ]}
                />

                <div className="grid grid-cols-3 gap-2 border-t border-line pt-4">
                  <Stat label="CVs leídos" value={total} />
                  <Stat label="Preseleccionados" value={accepted} tone="good" />
                  <Stat label="Mejor score" value={total ? topScore : "—"} />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function KpiTile({
  label,
  value,
  tone,
  hint,
}: {
  label: string;
  value: number | string;
  tone?: "good" | "accent";
  hint?: string;
}) {
  const toneCls = tone === "good" ? "text-good" : tone === "accent" ? "text-accent" : "text-ink";
  return (
    <div className="rounded-lg border border-line bg-paper-raised p-4">
      <div className={`font-mono text-2xl font-semibold tabular-nums ${toneCls}`}>{value}</div>
      <div className="mt-0.5 text-xs text-ink-faint">{label}</div>
      {hint && <div className="mt-0.5 text-[10px] text-ink-faint/80">{hint}</div>}
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number | string;
  tone?: "good";
}) {
  return (
    <div>
      <div
        className={`font-mono text-lg font-semibold tabular-nums ${tone === "good" ? "text-good" : "text-ink"}`}
      >
        {value}
      </div>
      <div className="text-[11px] text-ink-faint">{label}</div>
    </div>
  );
}
