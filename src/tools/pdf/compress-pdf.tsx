"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { pick } from "@/components/kit";
import { renamed } from "@/lib/files";
import { openPdf, PDF_ACCEPT, pdfOutput, rasterise } from "@/lib/pdf";

const levels = { tidy: null, medium: { dpi: 130, quality: 0.72 }, strong: { dpi: 96, quality: 0.55 } };

export default createFileTool({
  accept: PDF_ACCEPT,
  dropLabel: "Choose a PDF",
  action: "Compress PDF",
  compareSize: true,
  options: {
    level: pick("How small", "medium", { tidy: "Light", medium: "Smaller", strong: "Smallest" }, { hint: "Light keeps text selectable. The others turn pages into pictures, which suits scans." }),
  },
  async run([file], { level }, report) {
    const setting = levels[level];
    const doc = setting ? await rasterise(file, { ...setting, onProgress: (value) => report("Compressing", value) }) : await openPdf(file);
    const output = await pdfOutput(doc, renamed(file.name, "small", "pdf"));
    if (output.blob.size >= file.size) throw new Error("This PDF is already as small as this setting can make it. Try a stronger one, or keep your original.");
    return [output];
  },
});
