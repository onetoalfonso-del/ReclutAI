import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { renderDescriptorReport } from "@/lib/pdf-report";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const descriptor = await prisma.jobDescriptor.findUnique({
    where: { id },
    include: { candidates: { orderBy: { createdAt: "desc" } } },
  });

  if (!descriptor) {
    return NextResponse.json({ error: "Descriptor no encontrado." }, { status: 404 });
  }

  const buffer = await renderDescriptorReport(descriptor, descriptor.candidates);
  const filename = `reporte-${slugify(descriptor.title)}.pdf`;

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
