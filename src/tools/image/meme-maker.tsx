"use client";

import { createImageTool } from "@/components/factories/image-tool";
import { color, range, str } from "@/components/kit";
import { drawScaled } from "@/lib/image";
import { wrapText } from "@/lib/canvas-text";

export default createImageTool({
  suffix: "meme",
  options: {
    top: str("Top text", "When it finally works"),
    bottom: str("Bottom text", "and you don't know why"),
    size: range("Text size", 9, 3, 20, { unit: "%" }),
    color: color("Text colour", "#ffffff"),
  },
  process({ image, width, height }, v) {
    const { canvas, context } = drawScaled(image, width, height);
    const size = (width * v.size) / 100;
    context.font = `900 ${size}px Impact, "Arial Black", sans-serif`;
    context.textAlign = "center";
    context.textBaseline = "top";
    context.lineJoin = "round";
    context.lineWidth = size / 7;
    context.strokeStyle = "#000";
    context.fillStyle = v.color;
    const write = (text: string, atBottom: boolean) => {
      const lines = wrapText(context, text.toUpperCase(), width * 0.94);
      const start = atBottom ? height - lines.length * size * 1.1 - size * 0.25 : size * 0.25;
      lines.forEach((line, index) => {
        const y = start + index * size * 1.1;
        context.strokeText(line, width / 2, y);
        context.fillText(line, width / 2, y);
      });
    };
    if (v.top) write(v.top, false);
    if (v.bottom) write(v.bottom, true);
    return canvas;
  },
});
