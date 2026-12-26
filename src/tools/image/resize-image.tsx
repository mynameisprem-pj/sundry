"use client";

import { createImageTool } from "@/components/factories/image-tool";
import { flag, num, pick, range } from "@/components/kit";
import { drawScaled } from "@/lib/image";

export default createImageTool({
  suffix: "resized",
  compareSize: true,
  options: {
    by: pick("Resize by", "pixels", { pixels: "Pixels", percent: "Percent" }),
    width: num("Width", 1200, { min: 1, unit: "px", when: (v) => v.by === "pixels" }),
    height: num("Height", 800, { min: 1, unit: "px", when: (v) => v.by === "pixels" && !v.keep }),
    percent: range("Scale", 50, 5, 300, { step: 5, unit: "%", when: (v) => v.by === "percent" }),
    keep: flag("Keep proportions", true, { when: (v) => v.by === "pixels" }),
  },
  init: ({ width, height }) => ({ width, height }),
  process({ image, width, height }, v) {
    if (v.by === "percent") return drawScaled(image, (width * v.percent) / 100, (height * v.percent) / 100).canvas;
    if (!(v.width > 0) || (!v.keep && !(v.height > 0))) throw new Error("Enter a width and height above zero.");
    return drawScaled(image, v.width, v.keep ? (height * v.width) / width : v.height).canvas;
  },
});
