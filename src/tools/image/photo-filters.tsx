"use client";

import { createImageTool } from "@/components/factories/image-tool";
import { pick, range } from "@/components/kit";
import { makeCanvas } from "@/lib/image";

const looks = {
  none: "",
  warm: "sepia(.25) saturate(1.25)",
  cool: "hue-rotate(-12deg) saturate(1.1)",
  faded: "contrast(.85) brightness(1.1) saturate(.8)",
  drama: "contrast(1.35) saturate(1.2)",
  bw: "grayscale(1)",
  noir: "grayscale(1) contrast(1.5)",
  sepia: "sepia(1)",
  invert: "invert(1)",
};

export default createImageTool({
  suffix: "edited",
  options: {
    look: pick("Look", "none", { none: "Original", warm: "Warm", cool: "Cool", faded: "Faded", drama: "Drama", bw: "Black and white", noir: "Noir", sepia: "Sepia", invert: "Inverted" }),
    brightness: range("Brightness", 100, 0, 200, { unit: "%" }),
    contrast: range("Contrast", 100, 0, 200, { unit: "%" }),
    saturation: range("Colour", 100, 0, 200, { unit: "%" }),
    blur: range("Blur", 0, 0, 40, { unit: "px" }),
  },
  process({ image, width, height }, { look, brightness, contrast, saturation, blur }) {
    const { canvas, context } = makeCanvas(width, height);
    if (!("filter" in context)) throw new Error("This browser does not support photo filters. Try Chrome, Edge or Firefox.");
    context.filter = `${looks[look]} brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) blur(${blur}px)`;
    context.drawImage(image, 0, 0, width, height);
    return canvas;
  },
});
