export const WORD_ACCEPT = ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

/** Reads a Word document as safe HTML and as plain text. */
export async function readWord(file: File): Promise<{ html: string; text: string }> {
  const [mammoth, { default: DOMPurify }] = await Promise.all([import("mammoth"), import("dompurify")]);
  const arrayBuffer = await file.arrayBuffer();
  try {
    const [html, text] = await Promise.all([mammoth.convertToHtml({ arrayBuffer }), mammoth.extractRawText({ arrayBuffer })]);
    return { html: DOMPurify.sanitize(html.value), text: text.value };
  } catch {
    throw new Error("This document could not be opened. Only .docx files work, not the older .doc.");
  }
}
