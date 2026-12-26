"use client";

import { createImageTool } from "@/components/factories/image-tool";
import { num } from "@/components/kit";
import { extensionFor, renamed, type Output } from "@/lib/files";
import { makeCanvas, sameFormat, toBlob } from "@/lib/image";

export default createImageTool({
  suffix: "part",
  options: {
    columns: num("Columns", 3, { min: 1, max: 12, step: 1 }),
    rows: num("Rows", 3, { min: 1, max: 12, step: 1 }),
  },
  async process({ image, file, width, height }, { columns, rows }) {
    if (![columns, rows].every((n) => Number.isInteger(n) && n >= 1 && n <= 12)) throw new Error("Use 1 to 12 columns and rows.");
    const outputs: Output[] = [];
    for (let row = 0; row < rows; row++)
      for (let column = 0; column < columns; column++) {
        const w = width / columns;
        const h = height / rows;
        const { canvas, context } = makeCanvas(w, h);
        context.drawImage(image, column * w, row * h, w, h, 0, 0, canvas.width, canvas.height);
        const blob = await toBlob(canvas, sameFormat(file));
        outputs.push({ name: renamed(file.name, String(outputs.length + 1), extensionFor(blob.type)), blob });
      }
    return outputs;
  },
});
