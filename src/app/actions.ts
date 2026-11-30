"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { extractTextFromFile } from "@/lib/parse-file";
import {
  evaluateCandidate,
  extractDescriptorDraft,
  generateInterviewQuestions,
} from "@/lib/ai";
import { computeVerdict } from "@/lib/verdict";
import { logActivity } from "@/lib/activity";
import { saveOriginalFile } from "@/lib/storage";

function str(formData: FormData, key: string): string {
  return (formData.get(key) as string | null)?.trim() ?? "";
}

function intOr(formData: FormData, key: string, fallback: number): number {
  const raw = formData.get(key) as string | null;
  const n = raw ? parseInt(raw, 10) : NaN;
  return Number.isFinite(n) ? n : fallback;
}

export async function createDescriptor(formData: FormData) {
  const title = str(formData, "title");
  if (!title) throw new Error("El cargo necesita un título.");

  const mustHave = str(formData, "mustHave");
  const niceToHave = str(formData, "niceToHave");

  const descriptor = await prisma.jobDescriptor.create({
    data: {
      title,
      department: str(formData, "department") || null,
      mustHave,
      niceToHave,
      maxCvs: intOr(formData, "maxCvs", 50),
      minScore: intOr(formData, "minScore", 60),
    },
  });

  // Preguntas de entrevista generadas en base al cargo recién creado.
  // Si la IA falla por cualquier motivo, no bloquea la creación del descriptor.
  try {
    const questions = await generateInterviewQuestions({ jobTitle: title, mustHave, niceToHave });
    await prisma.jobDescriptor.update({
      where: { id: descriptor.id },
      data: { interviewQuestions: JSON.stringify(questions) },
    });
  } catch {
    // el usuario puede generarlas manualmente después desde el detalle del cargo
  }

  await logActivity(descriptor.id, "descriptor_creado", `Descriptor "${title}" creado.`);

  revalidatePath("/");
  redirect(`/descriptores/${descriptor.id}`);
}

export async function extractDescriptorFromFile(formData: FormData) {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Selecciona un archivo de descripción de cargo.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const text = await extractTextFromFile(file.name, buffer);
  if (!text || text.length < 20) {
    throw new Error("No se pudo extraer texto legible del archivo.");
  }

  const draft = await extractDescriptorDraft(text);

  return {
    title: draft.title ?? "",
    department: draft.department ?? "",
    mustHave: (draft.mustHave ?? []).join("\n"),
    niceToHave: (draft.niceToHave ?? []).join("\n"),
  };
}

export async function regenerateInterviewQuestions(formData: FormData) {
  const id = str(formData, "id");
  if (!id) throw new Error("Falta el id del cargo.");

  const descriptor = await prisma.jobDescriptor.findUniqueOrThrow({ where: { id } });

  const questions = await generateInterviewQuestions({
    jobTitle: descriptor.title,
    mustHave: descriptor.mustHave,
    niceToHave: descriptor.niceToHave,
  });

  await prisma.jobDescriptor.update({
    where: { id },
    data: { interviewQuestions: JSON.stringify(questions) },
  });

  await logActivity(
    id,
    "preguntas_generadas",
    `Preguntas de entrevista regeneradas (${questions.length}).`
  );

  revalidatePath(`/descriptores/${id}`);
}

export async function updateDescriptor(formData: FormData) {
  const id = str(formData, "id");
  const title = str(formData, "title");
  if (!id || !title) throw new Error("Falta el id o el título del cargo.");

  await prisma.jobDescriptor.update({
    where: { id },
    data: {
      title,
      department: str(formData, "department") || null,
      mustHave: str(formData, "mustHave"),
      niceToHave: str(formData, "niceToHave"),
      maxCvs: intOr(formData, "maxCvs", 50),
      minScore: intOr(formData, "minScore", 60),
    },
  });

  await logActivity(id, "descriptor_editado", `Descriptor "${title}" actualizado.`);

  revalidatePath("/");
  revalidatePath(`/descriptores/${id}`);
  redirect(`/descriptores/${id}`);
}

export async function deleteDescriptor(formData: FormData) {
  const id = str(formData, "id");
  if (!id) throw new Error("Falta el id del cargo.");

  await prisma.jobDescriptor.delete({ where: { id } });

  revalidatePath("/");
  redirect("/");
}

export async function deleteCandidate(formData: FormData) {
  const id = str(formData, "id");
  const jobDescriptorId = str(formData, "jobDescriptorId");
  if (!id) throw new Error("Falta el id del candidato.");

  const candidate = await prisma.candidate.delete({ where: { id } });

  await logActivity(jobDescriptorId, "cv_eliminado", `CV eliminado: ${candidate.fileName}.`);

  revalidatePath(`/descriptores/${jobDescriptorId}`);
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;

  async function worker() {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await fn(items[index]);
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

export async function uploadCandidates(formData: FormData) {
  const jobDescriptorId = str(formData, "jobDescriptorId");
  if (!jobDescriptorId) throw new Error("Falta el id del cargo.");

  const descriptor = await prisma.jobDescriptor.findUniqueOrThrow({
    where: { id: jobDescriptorId },
  });

  const existingCount = await prisma.candidate.count({ where: { jobDescriptorId } });
  const files = formData
    .getAll("files")
    .filter((f): f is File => f instanceof File && f.size > 0);

  const remainingSlots = Math.max(descriptor.maxCvs - existingCount, 0);
  const filesToProcess = files.slice(0, remainingSlots);

  const outcomes = await mapWithConcurrency(filesToProcess, 4, async (file) => {
    const candidate = await prisma.candidate.create({
      data: {
        jobDescriptorId,
        fileName: file.name,
        rawText: "",
        extracted: "{}",
        status: "processing",
        verdict: "processing",
      },
    });

    let filePath: string | null = null;

    try {
      const buffer = Buffer.from(await file.arrayBuffer());

      try {
        filePath = await saveOriginalFile(candidate.id, file.name, buffer);
      } catch {
        // si falla el guardado en disco, igual seguimos con el procesamiento
      }

      const text = await extractTextFromFile(file.name, buffer);
      if (!text || text.length < 20) {
        throw new Error("No se pudo extraer texto legible del archivo.");
      }

      const evaluation = await evaluateCandidate({
        jobTitle: descriptor.title,
        mustHave: descriptor.mustHave,
        niceToHave: descriptor.niceToHave,
        cvText: text,
      });

      const verdict = computeVerdict({
        missingMustHave: evaluation.missingMustHave,
        score: evaluation.score,
        minScore: descriptor.minScore,
      });

      await prisma.candidate.update({
        where: { id: candidate.id },
        data: {
          filePath,
          rawText: text.slice(0, 20000),
          fullName: evaluation.fullName || null,
          email: evaluation.email || null,
          phone: evaluation.phone || null,
          yearsExperience: evaluation.yearsExperience,
          extracted: JSON.stringify(evaluation),
          score: evaluation.score,
          verdict,
          reasoning: evaluation.reasoning,
          matchedMustHave: JSON.stringify(evaluation.matchedMustHave),
          missingMustHave: JSON.stringify(evaluation.missingMustHave),
          status: "done",
        },
      });

      return verdict;
    } catch (err) {
      await prisma.candidate.update({
        where: { id: candidate.id },
        data: {
          filePath,
          status: "error",
          verdict: "error",
          errorMessage: err instanceof Error ? err.message : "Error desconocido al procesar el CV.",
        },
      });
      return "error";
    }
  });

  if (outcomes.length > 0) {
    const accepted = outcomes.filter((v) => v === "accepted").length;
    const pool = outcomes.filter((v) => v === "pool").length;
    const discarded = outcomes.filter((v) => v === "discarded").length;
    const errors = outcomes.filter((v) => v === "error").length;

    await logActivity(
      jobDescriptorId,
      "cvs_procesados",
      `Se procesaron ${outcomes.length} CV(s): ${accepted} preseleccionados, ${pool} en talent pool, ${discarded} descartados` +
        (errors > 0 ? `, ${errors} con error.` : ".")
    );
  }

  revalidatePath(`/descriptores/${jobDescriptorId}`);
}
