"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { secret } from "@/components/kit";
import { renamed } from "@/lib/files";
import { PDF_ACCEPT, pdfOutput, rasterise } from "@/lib/pdf";

export default createFileTool({
  accept: PDF_ACCEPT,
  dropLabel: "Choose a locked PDF",
  action: "Remove password",
  options: { password: secret("Its password") },
  note: "You need to know the password. The new file is made from pictures of the pages, so its text cannot be selected.",
  async run([file], { password }, report) {
    const doc = await rasterise(file, { dpi: 200, quality: 0.85, password, onProgress: (value) => report("Rebuilding pages", value) });
    return [await pdfOutput(doc, renamed(file.name, "unlocked", "pdf"))];
  },
});
