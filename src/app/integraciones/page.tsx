type Integration = {
  name: string;
  status: "disponible" | "proximamente" | "requiere_acuerdo";
  note: string;
};

const STATUS_LABEL: Record<Integration["status"], string> = {
  disponible: "Disponible hoy",
  proximamente: "Próximamente",
  requiere_acuerdo: "Requiere acuerdo comercial",
};

const STATUS_CLS: Record<Integration["status"], string> = {
  disponible: "bg-good-soft text-good",
  proximamente: "bg-accent-soft text-accent",
  requiere_acuerdo: "bg-warn-soft text-warn",
};

const INTEGRATIONS: Integration[] = [
  {
    name: "Carga manual de CVs",
    status: "disponible",
    note: "Lo que ya usas hoy en cada descriptor de cargo — sin dependencias externas.",
  },
  {
    name: "Buzón de correo dedicado",
    status: "proximamente",
    note: "Un correo tipo postulaciones@empresa.cl reenviado automáticamente al sistema. Técnicamente simple, en el roadmap de la siguiente fase.",
  },
  {
    name: "API de tu ATS / HRIS",
    status: "proximamente",
    note: "Si ya tienes un sistema de reclutamiento interno, se conecta vía API a medida una vez definido cuál.",
  },
  {
    name: "LinkedIn Talent Solutions",
    status: "requiere_acuerdo",
    note: "Acceso vía API sujeto a un acuerdo de partner con LinkedIn (Talent Solutions).",
  },
  {
    name: "Trabajando.com",
    status: "requiere_acuerdo",
    note: "Requiere validar con el portal un canal de acceso a las postulaciones.",
  },
  {
    name: "Laborum",
    status: "requiere_acuerdo",
    note: "Requiere validar con el portal un canal de acceso a las postulaciones.",
  },
  {
    name: "Indeed",
    status: "requiere_acuerdo",
    note: "Ofrece API para empleadores sujeta a cuenta de employer verificada y aprobación de Indeed.",
  },
];

export default function IntegracionesPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <span className="font-mono text-xs uppercase tracking-wider text-accent">Integraciones</span>
        <h1 className="mt-1 text-2xl font-semibold text-ink">Portales de empleo y otros canales</h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-soft">
          Estado real de cada canal de ingesta de candidatos.
        </p>
      </div>

      <div className="rounded-lg border border-line bg-paper-raised p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-warn">Contexto</p>
        <p className="mt-1.5 text-sm text-ink-soft">
          Los portales de empleo no exponen acceso libre a sus candidatos — todos requieren un
          acuerdo comercial o técnico directo con el portal. Antes de comprometer una fecha para
          una integración específica, hay que confirmar con qué portales trabaja tu equipo y
          gestionar el acceso caso a caso.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {INTEGRATIONS.map((item) => (
          <div key={item.name} className="rounded-lg border border-line bg-paper-raised p-5">
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-medium text-ink">{item.name}</h2>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide ${STATUS_CLS[item.status]}`}
              >
                {STATUS_LABEL[item.status]}
              </span>
            </div>
            <p className="mt-2 text-sm text-ink-soft">{item.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
