"use client";

import { createImageTool } from "@/components/factories/image-tool";
import { pick, range } from "@/components/kit";
import { drawScaled, toBlob } from "@/lib/image";

export default createImageTool({
  suffix: "",
  options: {
    format: pick("Convert to", "image/jpeg", { "image/jpeg": "JPG", "image/png": "PNG", "image/webp": "WebP" }),
    quality: range("Quality", 92, 10, 100, { unit: "%", when: (v) => v.format !== "image/png" }),
  },
  process: ({ image, width, height }, { format, quality }) => toBlob(drawScaled(image, width, height).canvas, format, quality / 100),
});
