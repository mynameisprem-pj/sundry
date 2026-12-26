"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { num, pick, str } from "@/components/kit";
import { baseName, type Output } from "@/lib/files";
import { openPdf, PDF_ACCEPT, pdfLib, pdfOutput } from "@/lib/pdf";
import { parsePages } from "@/lib/page-ranges";

export default createFileTool({
  accept: PDF_ACCEPT,
  dropLabel: "Choose a PDF",
  action: "Split PDF",
  options: {
    mode: pick("Split into", "each", { each: "One file per page", every: "Equal parts", ranges: "My own ranges" }),
    size: num("Pages in each part", 2, { min: 1, step: 1, when: (v) => v.mode === "every" }),
    ranges: str("Ranges", "1-2, 3-", { hint: "Each range becomes its own file.", when: (v) => v.mode === "ranges" }),
  },
  async run([file], { mode, size, ranges }, report) {
    const { PDFDocument } = await pdfLib();
    const doc = await openPdf(file);
    const all = parsePages("", doc.getPageCount());
    let groups: number[][];
    if (mode === "ranges") groups = ranges.split(",").filter((part) => part.trim()).map((part) => parsePages(part, all.length));
    else {
      const length = mode === "each" ? 1 : Math.floor(size);
      if (!(length >= 1)) throw new Error("Each part needs at least one page.");
      groups = Array.from({ length: Math.ceil(all.length / length) }, (_, i) => all.slice(i * length, (i + 1) * length));
    }
    const outputs: Output[] = [];
    for (const group of groups) {
      report("Splitting", outputs.length / groups.length);
      const part = await PDFDocument.create();
      for (const page of await part.copyPages(doc, group.map((n) => n - 1))) part.addPage(page);
      const label = group.length > 1 ? `${group[0]}-${group.at(-1)}` : group[0];
      outputs.push(await pdfOutput(part, `${baseName(file.name)}-page-${label}.pdf`));
    }
    return outputs;
  },
});
