import Link from "next/link";
import { ACTIVITY_LABEL, type ActivityType } from "@/lib/activity";

// Orden fijo — es la parte que garantiza la separación de color entre
// segmentos adyacentes (validado con el script de la skill de dataviz).
// No reordenar sin volver a correr la validación.
const ORDER: ActivityType[] = [
  "descriptor_creado",
  "descriptor_editado",
  "cvs_procesados",
  "preguntas_generadas",
  "cv_eliminado",
];

const STROKE_CLASS: Record<ActivityType, string> = {
  descriptor_creado: "stroke-series-1",
  descriptor_editado: "stroke-series-2",
  cvs_procesados: "stroke-series-3",
  preguntas_generadas: "stroke-series-4",
  cv_eliminado: "stroke-series-5",
};

const DOT_CLASS: Record<ActivityType, string> = {
  descriptor_creado: "bg-series-1",
  descriptor_editado: "bg-series-2",
  cvs_procesados: "bg-series-3",
  preguntas_generadas: "bg-series-4",
  cv_eliminado: "bg-series-5",
};

const RADIUS = 40;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 2.2; // separación visual entre segmentos, en las mismas unidades del círculo

export function ActivityPieChart({ counts }: { counts: Partial<Record<ActivityType, number>> }) {
  const slices = ORDER.map((type) => ({ type, count: counts[type] ?? 0 })).filter(
    (s) => s.count > 0
  );
  const total = slices.reduce((sum, s) => sum + s.count, 0);

  if (total === 0) {
    return <p className="text-sm text-ink-faint">Aún no hay procesos registrados.</p>;
  }

  let offsetAcc = 0;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-10">
      <svg viewBox="0 0 100 100" className="h-40 w-40 shrink-0 -rotate-90">
        <circle cx="50" cy="50" r={RADIUS} fill="none" stroke="var(--line)" strokeWidth="16" />
        {slices.map((s) => {
          const length = (s.count / total) * CIRCUMFERENCE;
          const dash = Math.max(length - GAP, 0.001);
          const dashOffset = -offsetAcc;
          offsetAcc += length;
          return (
            <a key={s.type} href={`/historial?tipo=${s.type}`}>
              <title>{`${ACTIVITY_LABEL[s.type]}: ${s.count}`}</title>
              <circle
                cx="50"
                cy="50"
                r={RADIUS}
                fill="none"
                strokeWidth="16"
                strokeDasharray={`${dash} ${CIRCUMFERENCE - dash}`}
                strokeDashoffset={dashOffset}
                className={`${STROKE_CLASS[s.type]} cursor-pointer transition-opacity hover:opacity-75`}
              />
            </a>
          );
        })}
      </svg>

      <ul className="flex flex-col gap-2">
        {slices.map((s) => (
          <li key={s.type}>
            <Link
              href={`/historial?tipo=${s.type}`}
              className="flex items-center gap-2 text-sm text-ink-soft hover:text-accent"
            >
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${DOT_CLASS[s.type]}`} />
              {ACTIVITY_LABEL[s.type]}
              <span className="font-mono tabular-nums text-ink-faint">{s.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
