"use client";

import { useRef, useState, useTransition } from "react";
import { extractDescriptorFromFile, createDescriptor } from "@/app/actions";
import { DescriptorForm } from "@/components/DescriptorForm";

type Draft = {
  title: string;
  department: string;
  mustHave: string;
  niceToHave: string;
};

export function DescriptorUploadPrefill() {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFile(file: File) {
    setError(null);
    const fd = new FormData();
    fd.set("file", file);

    startTransition(async () => {
      try {
        const result = await extractDescriptorFromFile(fd);
        setDraft(result);
        setFormKey((k) => k + 1); // fuerza remount del form para aplicar los nuevos defaultValues
      } catch (err) {
        setError(err instanceof Error ? err.message : "No se pudo leer el archivo.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-lg border border-dashed border-line bg-paper-raised p-5">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium text-ink">
            Opcional: cargar descripción de cargo (PDF, DOCX o TXT)
          </span>
          <span className="text-xs text-ink-faint">
            La IA lee el documento y precompleta el formulario de abajo — igual puedes editarlo antes de guardar.
          </span>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            disabled={isPending}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
            className="block flex-1 text-sm text-ink-soft file:mr-3 file:rounded-md file:border-0 file:bg-accent-soft file:px-3 file:py-2 file:text-sm file:font-medium file:text-accent hover:file:bg-accent-soft/80 disabled:opacity-50"
          />
          {isPending && <span className="shrink-0 text-xs text-accent">Leyendo con IA…</span>}
        </div>
        {error && <p className="mt-2 text-xs text-critical">{error}</p>}
        {draft && !isPending && (
          <p className="mt-2 text-xs text-good">Formulario precompletado — revisa y ajusta antes de crear el descriptor.</p>
        )}
      </div>

      <div className="rounded-lg border border-line bg-paper-raised p-6 shadow-sm">
        <DescriptorForm
          key={formKey}
          action={createDescriptor}
          defaultValues={draft ?? undefined}
          submitLabel="Crear descriptor"
        />
      </div>
    </div>
  );
}
