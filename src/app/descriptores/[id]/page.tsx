import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { UploadCvs } from "@/components/UploadCvs";
import { CandidateTable } from "@/components/CandidateTable";
import { InterviewQuestions } from "@/components/InterviewQuestions";
import { ActivityTimeline } from "@/components/ActivityTimeline";

export const dynamic = "force-dynamic";

export default async function DescriptorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const descriptor = await prisma.jobDescriptor.findUnique({
    where: { id },
    include: { candidates: { orderBy: { createdAt: "desc" } } },
  });
  if (!descriptor) notFound();

  const activity = await prisma.activityLog.findMany({
    where: { jobDescriptorId: id },
    orderBy: { createdAt: "desc" },
    take: 15,
  });

  const mustHave = descriptor.mustHave.split("\n").map((s) => s.trim()).filter(Boolean);
  const niceToHave = descriptor.niceToHave.split("\n").map((s) => s.trim()).filter(Boolean);
  const slotsLeft = Math.max(descriptor.maxCvs - descriptor.candidates.length, 0);

  const accepted = descriptor.candidates.filter((c) => c.verdict === "accepted").length;
  const pool = descriptor.candidates.filter((c) => c.verdict === "pool").length;
  const discarded = descriptor.candidates.filter((c) => c.verdict === "discarded").length;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-accent">
            {descriptor.department || "Descriptor de cargo"}
          </span>
          <h1 className="mt-1 text-2xl font-semibold text-ink">{descriptor.title}</h1>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={`/api/descriptores/${descriptor.id}/reporte`}
            className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink-soft hover:bg-paper"
          >
            Descargar reporte PDF
          </a>
          <Link
            href={`/descriptores/${descriptor.id}/editar`}
            className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-ink-soft hover:bg-paper"
          >
            Editar
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <RequirementCard title="Requisitos excluyentes" items={mustHave} />
        <RequirementCard title="Requisitos deseables" items={niceToHave} />
      </div>

      <InterviewQuestions descriptorId={descriptor.id} questionsJson={descriptor.interviewQuestions} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SummaryStat label="CVs leídos" value={descriptor.candidates.length} />
        <SummaryStat label="Preseleccionados" value={accepted} tone="good" />
        <SummaryStat label="En talent pool" value={pool} tone="warn" />
        <SummaryStat label="Descartados" value={discarded} tone="critical" />
      </div>

      <UploadCvs jobDescriptorId={descriptor.id} slotsLeft={slotsLeft} />

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-faint">
          Ranking ({descriptor.candidates.length})
        </h2>
        <CandidateTable candidates={descriptor.candidates} />
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-faint">
          Historial de este cargo
        </h2>
        <div className="rounded-lg border border-line bg-paper-raised p-5">
          <ActivityTimeline entries={activity} />
        </div>
      </div>
    </div>
  );
}

function RequirementCard({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-lg border border-line bg-paper-raised p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">{title}</p>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-ink-faint">No especificado.</p>
      ) : (
        <ul className="mt-2 flex flex-col gap-1">
          {items.map((item, i) => (
            <li key={i} className="text-sm text-ink-soft">
              · {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SummaryStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone?: "good" | "warn" | "critical";
}) {
  const toneCls =
    tone === "good"
      ? "text-good"
      : tone === "warn"
        ? "text-warn"
        : tone === "critical"
          ? "text-critical"
          : "text-ink";
  return (
    <div className="rounded-lg border border-line bg-paper-raised p-3">
      <div className={`font-mono text-xl font-semibold tabular-nums ${toneCls}`}>{value}</div>
      <div className="text-[11px] text-ink-faint">{label}</div>
    </div>
  );
}
