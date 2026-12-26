"use client";

import { createImageTool } from "@/components/factories/image-tool";
import { color, pick, range } from "@/components/kit";
import { makeCanvas } from "@/lib/image";

export default createImageTool({
  suffix: "fitted",
  options: {
    shape: pick("Final shape", "1", { "1": "Square 1:1", "0.8": "Portrait 4:5", "0.5625": "Story 9:16", "1.7777": "Wide 16:9", same: "Same shape" }),
    padding: range("Border", 4, 0, 30, { unit: "%" }),
    fill: pick("Fill with", "blur", { blur: "Blurred photo", color: "Colour" }),
    color: color("Colour", "#ffffff", { when: (v) => v.fill === "color" }),
  },
  process({ image, width, height }, v) {
    const pad = (Math.max(width, height) * v.padding) / 100;
    const innerW = width + pad * 2;
    const innerH = height + pad * 2;
    const shape = v.shape === "same" ? innerW / innerH : Number(v.shape);
    const { canvas, context } = makeCanvas(Math.max(innerW, innerH * shape), Math.max(innerH, innerW / shape));
    if (v.fill === "color") {
      context.fillStyle = v.color;
      context.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      const cover = Math.max(canvas.width / width, canvas.height / height) * 1.15;
      context.filter = `blur(${canvas.width / 30}px) brightness(.85)`;
      context.drawImage(image, (canvas.width - width * cover) / 2, (canvas.height - height * cover) / 2, width * cover, height * cover);
      context.filter = "none";
    }
    context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2);
    return canvas;
  },
});
