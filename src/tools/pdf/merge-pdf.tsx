"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { openPdf, PDF_ACCEPT, pdfLib, pdfOutput } from "@/lib/pdf";

export default createFileTool({
  accept: PDF_ACCEPT,
  multiple: true,
  ordered: true,
  minFiles: 2,
  dropLabel: "Choose PDFs",
  action: "Merge PDFs",
  async run(files, _, report) {
    const { PDFDocument } = await pdfLib();
    const merged = await PDFDocument.create();
    for (const [index, file] of files.entries()) {
      report("Merging", index / files.length);
      const doc = await openPdf(file);
      for (const page of await merged.copyPages(doc, doc.getPageIndices())) merged.addPage(page);
    }
    return [await pdfOutput(merged, "merged.pdf")];
  },
});
