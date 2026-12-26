"use client";

import { createImageTool } from "@/components/factories/image-tool";
import { num } from "@/components/kit";
import { drawScaled, toBlob } from "@/lib/image";

/** Finds the best JPG quality under the limit, shrinking the picture only if quality alone is not enough. */
async function fitUnder(image: HTMLImageElement, width: number, height: number, limit: number): Promise<Blob> {
  for (let scale = 1; scale > 0.03; scale *= 0.8) {
    const { canvas } = drawScaled(image, width * scale, height * scale);
    let low = 0.3;
    let high = 0.95;
    let best: Blob | null = null;
    for (let i = 0; i < 6; i++) {
      const quality = (low + high) / 2;
      const blob = await toBlob(canvas, "image/jpeg", quality);
      if (blob.size <= limit) {
        best = blob;
        low = quality;
      } else high = quality;
    }
    if (best) return best;
  }
  throw new Error("The picture cannot get that small. Try a larger limit.");
}

export default createImageTool({
  suffix: "fitted",
  compareSize: true,
  options: { limit: num("Stay under", 50, { min: 2, unit: "KB", hint: "Common for exam, visa and job forms. Saves as JPG." }) },
  process({ image, width, height }, { limit }) {
    if (!(limit >= 2)) throw new Error("Enter a limit of 2 KB or more.");
    return fitUnder(image, width, height, limit * 1024);
  },
});
