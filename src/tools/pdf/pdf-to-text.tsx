"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { flag } from "@/components/kit";
import { drawPage, PDF_ACCEPT, readPdf } from "@/lib/pdf";
import { recognise } from "@/lib/ocr";

export default createFileTool({
  accept: PDF_ACCEPT,
  dropLabel: "Choose a PDF",
  action: "Get the text",
  options: { scan: flag("This is a scan", false, { hint: "Reads the words from pictures of the pages. Slower, English only." }) },
  async run([file], { scan }, report) {
    const doc = await readPdf(file);
    const pages: string[] = [];
    for (let number = 1; number <= doc.numPages; number++) {
      report("Reading pages", (number - 1) / doc.numPages);
      if (scan) {
        const { canvas } = await drawPage(doc, number, 2.5);
        pages.push(await recognise(canvas, "eng", (value) => report("Reading pages", (number - 1 + value) / doc.numPages)));
        continue;
      }
      const { items } = await (await doc.getPage(number)).getTextContent();
      pages.push(items.map((item) => ("str" in item ? item.str + (item.hasEOL ? "\n" : "") : "")).join(""));
    }
    const text = pages.join("\n\n").trim();
    if (!text) throw new Error('No text was found. If the pages are pictures, turn on "This is a scan".');
    return text;
  },
});
