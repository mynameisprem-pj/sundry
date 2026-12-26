"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { secret } from "@/components/kit";
import { renamed } from "@/lib/files";
import { openPdf, PDF_ACCEPT, pdfOutput } from "@/lib/pdf";

export default createFileTool({
  accept: PDF_ACCEPT,
  dropLabel: "Choose a PDF",
  action: "Lock PDF",
  options: { password: secret("Password"), again: secret("Same password again") },
  note: "There is no way to recover a forgotten password, so keep it somewhere safe.",
  async run([file], { password, again }) {
    if (!password) throw new Error("Choose a password first.");
    if (password !== again) throw new Error("The two passwords are different.");
    const doc = await openPdf(file);
    doc.encrypt({ userPassword: password, ownerPassword: password });
    return [await pdfOutput(doc, renamed(file.name, "locked", "pdf"))];
  },
});
