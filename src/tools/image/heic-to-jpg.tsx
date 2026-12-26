"use client";

import { createImageTool } from "@/components/factories/image-tool";
import { pick } from "@/components/kit";
import { drawScaled, toBlob } from "@/lib/image";

export default createImageTool({
  suffix: "",
  accept: ".heic,.heif,image/heic,image/heif",
  options: { format: pick("Convert to", "image/jpeg", { "image/jpeg": "JPG", "image/png": "PNG" }) },
  process: ({ image, width, height }, { format }) => toBlob(drawScaled(image, width, height).canvas, format, 0.92),
});
