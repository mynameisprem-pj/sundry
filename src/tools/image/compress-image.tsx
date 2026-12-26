"use client";

import { createImageTool } from "@/components/factories/image-tool";
import { pick, range } from "@/components/kit";
import { drawScaled, toBlob } from "@/lib/image";

export default createImageTool({
  suffix: "small",
  compareSize: true,
  options: {
    quality: range("Quality", 70, 10, 95, { step: 5, unit: "%", hint: "60 to 80 looks the same to most people." }),
    limit: pick("Longest side", "0", { "0": "Keep original", "2560": "2560 px", "1920": "1920 px", "1280": "1280 px", "800": "800 px" }),
    format: pick("Save as", "image/jpeg", { "image/jpeg": "JPG", "image/webp": "WebP" }, { hint: "WebP is smaller and keeps transparency." }),
  },
  process({ image, width, height }, { quality, limit, format }) {
    const scale = Number(limit) ? Math.min(1, Number(limit) / Math.max(width, height)) : 1;
    return toBlob(drawScaled(image, width * scale, height * scale).canvas, format, quality / 100);
  },
});
