import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ActivityTimeline } from "@/components/ActivityTimeline";
import { ACTIVITY_LABEL, type ActivityType } from "@/lib/activity";

export const dynamic = "force-dynamic";

export default async function HistorialPage({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string }>;
}) {
  const { tipo } = await searchParams;
  const filterLabel = tipo ? ACTIVITY_LABEL[tipo as ActivityType] : undefined;

  const entries = await prisma.activityLog.findMany({
    where: tipo ? { type: tipo } : undefined,
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { jobDescriptor: { select: { id: true, title: true } } },
  });

  return (
    <div className="flex flex-col gap-8">
      <div>
        <span className="font-mono text-xs uppercase tracking-wider text-accent">Historial</span>
        <h1 className="mt-1 text-2xl font-semibold text-ink">Actividad de todos los procesos</h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-soft">
          Cada vez que se crea o edita un descriptor, se procesan CVs, o se generan preguntas de
          entrevista, queda un registro acá — con trazabilidad de qué pasó y cuándo.
        </p>
      </div>

      {tipo && (
        <div className="flex items-center gap-2 rounded-md bg-accent-soft px-3 py-2 text-sm text-accent">
          <span>
            Filtrando por: <strong>{filterLabel ?? tipo}</strong>
          </span>
          <Link href="/historial" className="ml-auto text-xs underline hover:no-underline">
            Quitar filtro
          </Link>
        </div>
      )}

      <div className="rounded-lg border border-line bg-paper-raised p-5">
        <ActivityTimeline entries={entries} />
      </div>
    </div>
  );
}
