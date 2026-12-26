"use client";

import { createImageTool } from "@/components/factories/image-tool";
import { num, pick } from "@/components/kit";
import { drawScaled, toBlob } from "@/lib/image";

export default createImageTool({
  suffix: "",
  accept: ".svg,image/svg+xml",
  options: {
    width: num("Width", 1024, { min: 1, max: 16384, unit: "px" }),
    format: pick("Save as", "image/png", { "image/png": "PNG", "image/jpeg": "JPG", "image/webp": "WebP" }),
  },
  process({ image, width, height }, v) {
    if (!(v.width >= 1)) throw new Error("Enter a width above zero.");
    return toBlob(drawScaled(image, v.width, (height * v.width) / width).canvas, v.format);
  },
});
