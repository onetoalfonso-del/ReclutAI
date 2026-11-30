import { DescriptorUploadPrefill } from "@/components/DescriptorUploadPrefill";

export default function NuevoDescriptorPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="font-mono text-xs uppercase tracking-wider text-accent">
          Nuevo descriptor
        </span>
        <h1 className="mt-1 text-2xl font-semibold text-ink">Definir cargo a buscar</h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-soft">
          Esta información es la que la IA usa para filtrar, descartar y rankear los CVs. Sé
          específico en los requisitos excluyentes. Al crear el cargo también se generan
          automáticamente preguntas sugeridas para la entrevista.
        </p>
      </div>

      <DescriptorUploadPrefill />
    </div>
  );
}
