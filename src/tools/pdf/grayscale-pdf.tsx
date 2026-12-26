"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { renamed } from "@/lib/files";
import { PDF_ACCEPT, pdfOutput, rasterise } from "@/lib/pdf";

function drain(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d")!;
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = pixels;
  for (let i = 0; i < data.length; i += 4) data[i] = data[i + 1] = data[i + 2] = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  context.putImageData(pixels, 0, 0);
}

export default createFileTool({
  accept: PDF_ACCEPT,
  dropLabel: "Choose a PDF",
  action: "Make black and white",
  note: "Pages become pictures, so text in the new file cannot be selected.",
  async run([file], _, report) {
    const doc = await rasterise(file, { dpi: 180, quality: 0.8, edit: drain, onProgress: (value) => report("Removing colour", value) });
    return [await pdfOutput(doc, renamed(file.name, "grey", "pdf"))];
  },
});
