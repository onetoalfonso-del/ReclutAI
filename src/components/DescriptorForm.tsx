"use client";

import { useFormStatus } from "react-dom";

type DescriptorFormValues = {
  id?: string;
  title?: string;
  department?: string | null;
  mustHave?: string;
  niceToHave?: string;
  maxCvs?: number;
  minScore?: number;
};

export function DescriptorForm({
  action,
  defaultValues,
  submitLabel,
}: {
  action: (formData: FormData) => void;
  defaultValues?: DescriptorFormValues;
  submitLabel: string;
}) {
  return (
    <form action={action} className="flex flex-col gap-6">
      {defaultValues?.id && <input type="hidden" name="id" defaultValue={defaultValues.id} />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Título del cargo" required>
          <input
            name="title"
            required
            defaultValue={defaultValues?.title}
            placeholder="Ej. Desarrollador/a Backend Senior"
            className={inputCls}
          />
        </Field>
        <Field label="Área / departamento">
          <input
            name="department"
            defaultValue={defaultValues?.department ?? ""}
            placeholder="Ej. Tecnología"
            className={inputCls}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field
          label="Requisitos excluyentes (must-have)"
          hint="Uno por línea. Si falta alguno, el candidato queda descartado."
        >
          <textarea
            name="mustHave"
            rows={5}
            defaultValue={defaultValues?.mustHave}
            placeholder={"3+ años con Node.js\nInglés intermedio\nDisponibilidad para trabajo híbrido"}
            className={inputCls}
          />
        </Field>
        <Field
          label="Requisitos deseables (nice-to-have)"
          hint="Uno por línea. Suman al puntaje pero no descartan."
        >
          <textarea
            name="niceToHave"
            rows={5}
            defaultValue={defaultValues?.niceToHave}
            placeholder={"Experiencia con AWS\nConocimiento de TypeScript\nExperiencia liderando equipos"}
            className={inputCls}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field
          label="Cantidad máxima de CVs a procesar"
          hint="Corta la lectura una vez alcanzado este número."
        >
          <input
            type="number"
            name="maxCvs"
            min={1}
            defaultValue={defaultValues?.maxCvs ?? 50}
            className={inputCls}
          />
        </Field>
        <Field
          label="Puntaje mínimo para preseleccionar"
          hint="0 a 100. Por debajo, el candidato queda en el talent pool."
        >
          <input
            type="number"
            name="minScore"
            min={0}
            max={100}
            defaultValue={defaultValues?.minScore ?? 60}
            className={inputCls}
          />
        </Field>
      </div>

      <div className="flex justify-end">
        <SubmitButton label={submitLabel} />
      </div>
    </form>
  );
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Guardando…" : label}
    </button>
  );
}

const inputCls =
  "w-full rounded-md border border-line bg-paper-raised px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent";

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-ink">
        {label}
        {required && <span className="text-critical"> *</span>}
      </span>
      {children}
      {hint && <span className="text-xs text-ink-faint">{hint}</span>}
    </label>
  );
}
