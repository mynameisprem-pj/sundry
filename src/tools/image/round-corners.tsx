"use client";

import { createImageTool } from "@/components/factories/image-tool";
import { pick, range } from "@/components/kit";
import { makeCanvas } from "@/lib/image";

export default createImageTool({
  suffix: "rounded",
  type: "image/png",
  options: {
    shape: pick("Shape", "circle", { circle: "Circle", round: "Rounded corners" }),
    radius: range("Roundness", 12, 1, 50, { unit: "%", when: (v) => v.shape === "round" }),
  },
  process({ image, width, height }, { shape, radius }) {
    const side = Math.min(width, height);
    const circle = shape === "circle";
    const { canvas, context } = circle ? makeCanvas(side, side) : makeCanvas(width, height);
    context.beginPath();
    context.roundRect(0, 0, canvas.width, canvas.height, circle ? side / 2 : (side * radius) / 100);
    context.clip();
    context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2);
    return canvas;
  },
});
