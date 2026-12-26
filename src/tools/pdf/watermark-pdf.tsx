"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { color, range, str } from "@/components/kit";
import { hexToRgb } from "@/lib/colour";
import { renamed } from "@/lib/files";
import { openPdf, PDF_ACCEPT, pdfLib, pdfOutput } from "@/lib/pdf";
import { textPicture } from "@/lib/text-picture";

export default createFileTool({
  accept: PDF_ACCEPT,
  dropLabel: "Choose a PDF",
  action: "Add watermark",
  options: {
    text: str("Watermark", "CONFIDENTIAL"),
    size: range("Size", 60, 20, 100, { unit: "%" }),
    opacity: range("Strength", 20, 5, 80, { unit: "%" }),
    color: color("Colour", "#b42318"),
  },
  async run([file], { text, size, opacity, color: hex }) {
    if (!text.trim()) throw new Error("Write the watermark text first.");
    hexToRgb(hex);
    const { degrees } = await pdfLib();
    const doc = await openPdf(file);
    // Drawn as a picture so that any language or symbol works.
    const mark = await doc.embedPng(await textPicture(text, hex));
    for (const page of doc.getPages()) {
      const { width, height } = page.getSize();
      const w = (Math.hypot(width, height) * size) / 100;
      const h = (w * mark.height) / mark.width;
      const angle = Math.atan2(height, width);
      page.drawImage(mark, {
        width: w,
        height: h,
        x: width / 2 - (w / 2) * Math.cos(angle) + (h / 2) * Math.sin(angle),
        y: height / 2 - (w / 2) * Math.sin(angle) - (h / 2) * Math.cos(angle),
        rotate: degrees((angle * 180) / Math.PI),
        opacity: opacity / 100,
      });
    }
    return [await pdfOutput(doc, renamed(file.name, "watermarked", "pdf"))];
  },
});
