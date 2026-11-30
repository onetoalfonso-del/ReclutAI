import mammoth from "mammoth";

// Import the internal module directly, not the package's index.js: that file
// runs a debug block on load (reads a fixture PDF) whenever `module.parent` is
// falsy, which is how bundlers evaluate it — it crashes builds with an ENOENT.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdfParse = require("pdf-parse/lib/pdf-parse.js") as (
  buf: Buffer
) => Promise<{ text: string }>;

export async function extractTextFromFile(fileName: string, buffer: Buffer): Promise<string> {
  const ext = fileName.toLowerCase().split(".").pop() ?? "";

  if (ext === "pdf") {
    const result = await pdfParse(buffer);
    return result.text.trim();
  }

  if (ext === "docx") {
    const result = await mammoth.extractRawText({ buffer });
    return result.value.trim();
  }

  if (ext === "txt") {
    return buffer.toString("utf-8").trim();
  }

  throw new Error(`Formato .${ext} no soportado. Usa PDF, DOCX o TXT.`);
}
