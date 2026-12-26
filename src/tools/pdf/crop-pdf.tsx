"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { num } from "@/components/kit";
import { renamed } from "@/lib/files";
import { openPdf, PDF_ACCEPT, pdfOutput } from "@/lib/pdf";

const side = (label: string) => num(label, 10, { min: 0, unit: "mm" });

export default createFileTool({
  accept: PDF_ACCEPT,
  dropLabel: "Choose a PDF",
  action: "Trim margins",
  options: { top: side("Off the top"), right: side("Off the right"), bottom: side("Off the bottom"), left: side("Off the left") },
  async run([file], sides) {
    const [top, right, bottom, left] = [sides.top, sides.right, sides.bottom, sides.left].map((mm) => ((mm || 0) * 72) / 25.4);
    const doc = await openPdf(file);
    for (const page of doc.getPages()) {
      const { x, y, width, height } = page.getCropBox();
      if (left + right >= width || top + bottom >= height) throw new Error("That trims away the whole page. Use smaller numbers.");
      page.setCropBox(x + left, y + bottom, width - left - right, height - top - bottom);
    }
    return [await pdfOutput(doc, renamed(file.name, "trimmed", "pdf"))];
  },
});
