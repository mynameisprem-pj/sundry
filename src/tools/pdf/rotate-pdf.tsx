"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { pick, str } from "@/components/kit";
import { renamed } from "@/lib/files";
import { openPdf, PDF_ACCEPT, pdfLib, pdfOutput } from "@/lib/pdf";
import { parsePages } from "@/lib/page-ranges";

export default createFileTool({
  accept: PDF_ACCEPT,
  dropLabel: "Choose a PDF",
  action: "Rotate PDF",
  options: {
    turn: pick("Turn", "90", { "90": "Right", "270": "Left", "180": "Upside down" }),
    pages: str("Pages", "", { placeholder: "All, or 1-3, 5" }),
  },
  async run([file], { turn, pages }) {
    const { degrees } = await pdfLib();
    const doc = await openPdf(file);
    for (const number of new Set(parsePages(pages, doc.getPageCount()))) {
      const page = doc.getPage(number - 1);
      page.setRotation(degrees((page.getRotation().angle + Number(turn)) % 360));
    }
    return [await pdfOutput(doc, renamed(file.name, "rotated", "pdf"))];
  },
});
