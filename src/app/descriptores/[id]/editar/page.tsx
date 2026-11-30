import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { updateDescriptor, deleteDescriptor } from "@/app/actions";
import { DescriptorForm } from "@/components/DescriptorForm";

export default async function EditarDescriptorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const descriptor = await prisma.jobDescriptor.findUnique({ where: { id } });
  if (!descriptor) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-xs uppercase tracking-wider text-accent">
          Editar descriptor
        </span>
        <h1 className="mt-1 text-2xl font-semibold text-ink">{descriptor.title}</h1>
      </div>

      <div className="rounded-lg border border-line bg-paper-raised p-6 shadow-sm">
        <DescriptorForm
          action={updateDescriptor}
          defaultValues={descriptor}
          submitLabel="Guardar cambios"
        />
      </div>

      <form
        action={deleteDescriptor}
        className="rounded-lg border border-critical/30 bg-critical-soft p-4"
      >
        <input type="hidden" name="id" defaultValue={descriptor.id} />
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-critical">Eliminar este descriptor</p>
            <p className="text-xs text-ink-soft">
              Se eliminan también todos los CVs procesados para este cargo. No se puede deshacer.
            </p>
          </div>
          <button
            type="submit"
            className="shrink-0 rounded-md border border-critical/40 px-3 py-1.5 text-sm font-medium text-critical hover:bg-critical/10"
          >
            Eliminar
          </button>
        </div>
      </form>
    </div>
  );
}
