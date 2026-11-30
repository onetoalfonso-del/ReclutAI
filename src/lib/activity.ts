import { prisma } from "@/lib/prisma";

export type ActivityType =
  | "descriptor_creado"
  | "descriptor_editado"
  | "cvs_procesados"
  | "cv_eliminado"
  | "preguntas_generadas";

export async function logActivity(
  jobDescriptorId: string,
  type: ActivityType,
  message: string
) {
  await prisma.activityLog.create({
    data: { jobDescriptorId, type, message },
  });
}

export const ACTIVITY_LABEL: Record<ActivityType, string> = {
  descriptor_creado: "Descriptor creado",
  descriptor_editado: "Descriptor editado",
  cvs_procesados: "CVs procesados",
  cv_eliminado: "CV eliminado",
  preguntas_generadas: "Preguntas de entrevista",
};
