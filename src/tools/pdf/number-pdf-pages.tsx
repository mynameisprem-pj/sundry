"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { num, pick } from "@/components/kit";
import { renamed } from "@/lib/files";
import { openPdf, PDF_ACCEPT, pdfLib, pdfOutput } from "@/lib/pdf";

export default createFileTool({
  accept: PDF_ACCEPT,
  dropLabel: "Choose a PDF",
  action: "Add page numbers",
  options: {
    place: pick("Position", "bc", { bc: "Bottom centre", br: "Bottom right", bl: "Bottom left", tc: "Top centre", tr: "Top right" }),
    style: pick("Style", "n", { n: "1", of: "1 of 10", page: "Page 1" }),
    first: num("Start at", 1, { step: 1 }),
    size: num("Text size", 11, { min: 6, max: 40, unit: "pt" }),
  },
  async run([file], { place, style, first, size }) {
    if (![first, size].every(Number.isFinite) || size <= 0) throw new Error("Enter a starting number and a text size.");
    const { StandardFonts, rgb } = await pdfLib();
    const doc = await openPdf(file);
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const total = doc.getPageCount() + first - 1;
    doc.getPages().forEach((page, index) => {
      const n = first + index;
      const text = style === "n" ? `${n}` : style === "of" ? `${n} of ${total}` : `Page ${n}`;
      const { width, height } = page.getSize();
      const w = font.widthOfTextAtSize(text, size);
      const x = place[1] === "c" ? (width - w) / 2 : place[1] === "r" ? width - w - 36 : 36;
      page.drawText(text, { x, y: place[0] === "b" ? 26 : height - 26 - size, size, font, color: rgb(0.15, 0.15, 0.15) });
    });
    return [await pdfOutput(doc, renamed(file.name, "numbered", "pdf"))];
  },
});
