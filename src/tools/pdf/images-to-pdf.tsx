"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { IMAGE_ACCEPT } from "@/components/factories/image-tool";
import { pick, range } from "@/components/kit";
import { drawScaled, heightOf, loadImage, toBlob, widthOf } from "@/lib/image";
import { pdfLib, pdfOutput } from "@/lib/pdf";

export default createFileTool({
  accept: IMAGE_ACCEPT,
  multiple: true,
  ordered: true,
  dropLabel: "Choose pictures",
  action: "Make PDF",
  options: {
    page: pick("Page", "a4", { a4: "A4", letter: "Letter", fit: "Same as picture" }),
    margin: range("Margin", 5, 0, 30, { unit: " mm" }),
  },
  async run(files, { page, margin }, report) {
    const { PDFDocument, PageSizes } = await pdfLib();
    const doc = await PDFDocument.create();
    const space = (margin * 72) / 25.4;
    for (const [index, file] of files.entries()) {
      report("Adding pictures", index / files.length);
      const image = await loadImage(file);
      const [w, h] = [widthOf(image), heightOf(image)];
      const limit = Math.min(1, 3000 / Math.max(w, h));
      const jpg = await doc.embedJpg(await (await toBlob(drawScaled(image, w * limit, h * limit).canvas, "image/jpeg", 0.9)).arrayBuffer());
      let size: [number, number] = [w * 0.75 + space * 2, h * 0.75 + space * 2];
      if (page !== "fit") {
        const [short, long] = page === "a4" ? PageSizes.A4 : PageSizes.Letter;
        size = w > h ? [long, short] : [short, long];
      }
      const scale = Math.min((size[0] - space * 2) / w, (size[1] - space * 2) / h);
      doc.addPage(size).drawImage(jpg, { x: (size[0] - w * scale) / 2, y: (size[1] - h * scale) / 2, width: w * scale, height: h * scale });
    }
    return [await pdfOutput(doc, "pictures.pdf")];
  },
});
