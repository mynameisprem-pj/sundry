"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { pick, str } from "@/components/kit";
import { renamed } from "@/lib/files";
import { openPdf, PDF_ACCEPT, pdfLib, pdfOutput } from "@/lib/pdf";
import { parsePages } from "@/lib/page-ranges";

export default createFileTool({
  accept: PDF_ACCEPT,
  dropLabel: "Choose a PDF",
  action: "Make the new PDF",
  options: {
    mode: pick("I want to", "keep", { keep: "Keep pages", drop: "Delete pages" }),
    pages: str("Pages", "1", { hint: "Write pages like 1-3, 5. They are kept in the order you write them." }),
  },
  async run([file], { mode, pages }) {
    const { PDFDocument } = await pdfLib();
    const doc = await openPdf(file);
    if (!pages.trim()) throw new Error("Write the pages, such as 1-3, 5.");
    const chosen = parsePages(pages, doc.getPageCount());
    const kept = mode === "keep" ? chosen : parsePages("", doc.getPageCount()).filter((page) => !chosen.includes(page));
    if (!kept.length) throw new Error("That would delete every page.");
    const next = await PDFDocument.create();
    for (const page of await next.copyPages(doc, kept.map((n) => n - 1))) next.addPage(page);
    return [await pdfOutput(next, renamed(file.name, "pages", "pdf"))];
  },
});
