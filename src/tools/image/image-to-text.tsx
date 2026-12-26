"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { IMAGE_ACCEPT } from "@/components/factories/image-tool";
import { pick } from "@/components/kit";
import { drawScaled, heightOf, loadImage, widthOf } from "@/lib/image";
import { ocrLanguages, recognise } from "@/lib/ocr";

export default createFileTool({
  accept: IMAGE_ACCEPT,
  multiple: true,
  action: "Read the text",
  dropLabel: "Choose a photo, scan or screenshot",
  options: { language: pick("Language", "eng", ocrLanguages) },
  note: "Printed text works best. Languages other than English download a dictionary from jsDelivr the first time. The picture itself stays here.",
  async run(files, { language }, report) {
    const pages: string[] = [];
    for (const [index, file] of files.entries()) {
      const image = await loadImage(file);
      const { canvas } = drawScaled(image, widthOf(image), heightOf(image));
      pages.push(await recognise(canvas, language, (value) => report(`Reading ${index + 1} of ${files.length}`, value)));
    }
    const text = pages.join("\n\n").trim();
    if (!text) throw new Error("No text was found. Try a sharper or straighter picture.");
    return text;
  },
});
