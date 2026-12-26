"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { pick } from "@/components/kit";
import { renamed } from "@/lib/files";
import { openPdf, PDF_ACCEPT, pdfLib, pdfOutput } from "@/lib/pdf";

export default createFileTool({
  accept: PDF_ACCEPT,
  dropLabel: "Choose a PDF",
  action: "Arrange pages",
  options: { count: pick("Pages on each sheet", "2", { "2": "2", "4": "4", "6": "6", "9": "9" }) },
  note: "Makes A4 sheets that save paper when you print.",
  async run([file], { count }) {
    const { PDFDocument, PageSizes } = await pdfLib();
    const source = await openPdf(file);
    const doc = await PDFDocument.create();
    const [columns, rows] = { "2": [2, 1], "4": [2, 2], "6": [3, 2], "9": [3, 3] }[count];
    const [short, long] = PageSizes.A4;
    const size: [number, number] = columns > rows ? [long, short] : [short, long];
    const pages = await doc.embedPages(source.getPages());
    const gap = 12;
    const w = (size[0] - gap * (columns + 1)) / columns;
    const h = (size[1] - gap * (rows + 1)) / rows;
    pages.forEach((page, i) => {
      const slot = i % (columns * rows);
      const sheet = slot === 0 ? doc.addPage(size) : doc.getPage(doc.getPageCount() - 1);
      const scale = Math.min(w / page.width, h / page.height);
      sheet.drawPage(page, {
        x: gap + (slot % columns) * (w + gap) + (w - page.width * scale) / 2,
        y: size[1] - gap - h - Math.floor(slot / columns) * (h + gap) + (h - page.height * scale) / 2,
        xScale: scale,
        yScale: scale,
      });
    });
    return [await pdfOutput(doc, renamed(file.name, `${count}-per-sheet`, "pdf"))];
  },
});
