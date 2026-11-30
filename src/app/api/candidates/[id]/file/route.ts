import { readFile } from "fs/promises";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveStoredFilePath } from "@/lib/storage";

const MIME_BY_EXT: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  txt: "text/plain",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const candidate = await prisma.candidate.findUnique({ where: { id } });
  if (!candidate || !candidate.filePath) {
    return NextResponse.json(
      { error: "No hay un archivo original guardado para este candidato." },
      { status: 404 }
    );
  }

  try {
    const buffer = await readFile(resolveStoredFilePath(candidate.filePath));
    const ext = candidate.fileName.toLowerCase().split(".").pop() ?? "";

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": MIME_BY_EXT[ext] ?? "application/octet-stream",
        "Content-Disposition": `inline; filename="${candidate.fileName}"`,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "El archivo original ya no está disponible en el servidor." },
      { status: 404 }
    );
  }
}
