import Link from "next/link";
import { ACTIVITY_LABEL, type ActivityType } from "@/lib/activity";

export type ActivityEntry = {
  id: string;
  type: string;
  message: string;
  createdAt: Date;
  jobDescriptor?: { id: string; title: string };
};

const DOT_CLS: Record<string, string> = {
  descriptor_creado: "bg-accent",
  descriptor_editado: "bg-ink-faint",
  cvs_procesados: "bg-good",
  cv_eliminado: "bg-critical",
  preguntas_generadas: "bg-accent-2",
};

function formatTimestamp(date: Date): string {
  return new Intl.DateTimeFormat("es-CL", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function ActivityTimeline({ entries }: { entries: ActivityEntry[] }) {
  if (entries.length === 0) {
    return (
      <p className="text-sm text-ink-faint">Todavía no hay actividad registrada.</p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {entries.map((e) => (
        <li key={e.id} className="flex items-start gap-3">
          <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${DOT_CLS[e.type] ?? "bg-line"}`} />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-ink-soft">
              {e.jobDescriptor && (
                <Link
                  href={`/descriptores/${e.jobDescriptor.id}`}
                  className="font-medium text-ink hover:text-accent"
                >
                  {e.jobDescriptor.title}
                </Link>
              )}
              {e.jobDescriptor && " — "}
              {e.message}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-ink-faint">
              {ACTIVITY_LABEL[e.type as ActivityType] ?? e.type} · {formatTimestamp(e.createdAt)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
