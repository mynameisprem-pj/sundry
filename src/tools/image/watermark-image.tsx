"use client";

import { createImageTool } from "@/components/factories/image-tool";
import { color, pick, range, str } from "@/components/kit";
import { drawScaled } from "@/lib/image";

export default createImageTool({
  suffix: "watermarked",
  options: {
    text: str("Watermark", "© Your name"),
    place: pick("Position", "tile", { tile: "Repeat all over", center: "Centre", br: "Bottom right", bl: "Bottom left", tr: "Top right", tl: "Top left" }),
    size: range("Size", 5, 1, 25, { unit: "%" }),
    opacity: range("Strength", 35, 5, 100, { unit: "%" }),
    color: color("Colour", "#ffffff"),
  },
  process({ image, width, height }, v) {
    const { canvas, context } = drawScaled(image, width, height);
    const size = Math.max(8, (width * v.size) / 100);
    const margin = size * 0.7;
    context.font = `600 ${size}px system-ui, sans-serif`;
    context.fillStyle = v.color;
    context.globalAlpha = v.opacity / 100;
    context.textBaseline = "middle";
    if (v.place === "tile") {
      const stepX = context.measureText(v.text).width + size * 2.5;
      const reach = Math.hypot(width, height);
      context.translate(width / 2, height / 2);
      context.rotate(-Math.PI / 7);
      for (let y = -reach / 2, row = 0; y < reach / 2; y += size * 3.2, row++)
        for (let x = -reach / 2 - (row % 2) * (stepX / 2); x < reach / 2; x += stepX) context.fillText(v.text, x, y);
      return canvas;
    }
    const [vertical, horizontal] = v.place === "center" ? ["c", "c"] : v.place;
    context.textAlign = horizontal === "c" ? "center" : horizontal === "l" ? "left" : "right";
    const x = horizontal === "c" ? width / 2 : horizontal === "l" ? margin : width - margin;
    const y = vertical === "c" ? height / 2 : vertical === "t" ? margin + size / 2 : height - margin - size / 2;
    context.fillText(v.text, x, y);
    return canvas;
  },
});
