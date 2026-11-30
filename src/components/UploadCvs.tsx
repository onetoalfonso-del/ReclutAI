"use client";

import { useRef } from "react";
import { useFormStatus } from "react-dom";
import { uploadCandidates } from "@/app/actions";

export function UploadCvs({
  jobDescriptorId,
  slotsLeft,
}: {
  jobDescriptorId: string;
  slotsLeft: number;
}) {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        await uploadCandidates(formData);
        formRef.current?.reset();
      }}
      className="flex flex-col gap-3 rounded-lg border border-line bg-paper-raised p-5 shadow-sm"
    >
      <input type="hidden" name="jobDescriptorId" defaultValue={jobDescriptorId} />
      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium text-ink">Cargar CVs (PDF, DOCX o TXT)</span>
        <span className="text-xs text-ink-faint">
          {slotsLeft > 0
            ? `Quedan ${slotsLeft} cupos según el máximo configurado para este cargo.`
            : "Se alcanzó el máximo de CVs configurado para este cargo — sube una versión con cupos mayores para seguir procesando."}
        </span>
      </div>
      <input
        type="file"
        name="files"
        multiple
        accept=".pdf,.docx,.txt"
        disabled={slotsLeft <= 0}
        className="block w-full text-sm text-ink-soft file:mr-3 file:rounded-md file:border-0 file:bg-accent-soft file:px-3 file:py-2 file:text-sm file:font-medium file:text-accent hover:file:bg-accent-soft/80 disabled:opacity-50"
      />
      <div className="flex justify-end">
        <SubmitButton disabled={slotsLeft <= 0} />
      </div>
    </form>
  );
}

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Leyendo y evaluando con IA…" : "Procesar CVs"}
    </button>
  );
}
