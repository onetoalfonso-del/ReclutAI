import { mkdir, writeFile } from "fs/promises";
import path from "path";

// Los CVs originales se guardan dentro del proyecto, no en /public — no queremos
// que queden servibles como archivo estático sin control alguno.
const STORAGE_DIR = path.join(process.cwd(), "storage", "cvs");

function sanitizeFileName(name: string): string {
  const safe = name.replace(/[^a-zA-Z0-9._-]/g, "_");
  return safe.slice(-120) || "archivo";
}

/**
 * Guarda el archivo original de un candidato en disco y devuelve el nombre
 * almacenado (no la ruta absoluta) para persistir en la base de datos.
 */
export async function saveOriginalFile(
  candidateId: string,
  fileName: string,
  buffer: Buffer
): Promise<string> {
  await mkdir(STORAGE_DIR, { recursive: true });
  const storedName = `${candidateId}-${sanitizeFileName(fileName)}`;
  await writeFile(path.join(STORAGE_DIR, storedName), buffer);
  return storedName;
}

export function resolveStoredFilePath(storedName: string): string {
  return path.join(STORAGE_DIR, storedName);
}
