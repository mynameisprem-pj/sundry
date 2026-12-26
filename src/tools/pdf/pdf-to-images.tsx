"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { pick, str } from "@/components/kit";
import { extensionFor, renamed, type Output } from "@/lib/files";
import { toBlob } from "@/lib/image";
import { drawPage, PDF_ACCEPT, readPdf } from "@/lib/pdf";
import { parsePages } from "@/lib/page-ranges";

export default createFileTool({
  accept: PDF_ACCEPT,
  dropLabel: "Choose a PDF",
  action: "Turn into pictures",
  options: {
    format: pick("Save as", "image/jpeg", { "image/jpeg": "JPG", "image/png": "PNG" }),
    dpi: pick("Sharpness", "150", { "96": "Screen", "150": "Good", "300": "Print" }),
    pages: str("Pages", "", { placeholder: "All, or 1-3, 5" }),
  },
  async run([file], { format, dpi, pages }, report) {
    const doc = await readPdf(file);
    const numbers = parsePages(pages, doc.numPages);
    const outputs: Output[] = [];
    for (const number of numbers) {
      const { canvas } = await drawPage(doc, number, Number(dpi) / 72);
      outputs.push({ name: renamed(file.name, `page-${number}`, extensionFor(format)), blob: await toBlob(canvas, format) });
      report("Drawing pages", outputs.length / numbers.length);
    }
    return outputs;
  },
});
