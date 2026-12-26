"use client";

import { createImageTool } from "@/components/factories/image-tool";
import { range } from "@/components/kit";
import { drawScaled, makeCanvas } from "@/lib/image";

export default createImageTool({
  suffix: "pixel",
  options: { blocks: range("Blocks across", 64, 8, 200) },
  process({ image, width, height }, { blocks }) {
    const small = drawScaled(image, blocks, (blocks * height) / width);
    const { canvas, context } = makeCanvas(width, height);
    context.imageSmoothingEnabled = false;
    context.drawImage(small.canvas, 0, 0, canvas.width, canvas.height);
    return canvas;
  },
});
