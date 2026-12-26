"use client";

import { createImageTool } from "@/components/factories/image-tool";
import { color, flag, range } from "@/components/kit";
import { makeCanvas } from "@/lib/image";

export default createImageTool({
  suffix: "framed",
  type: "image/png",
  options: {
    from: color("Background from", "#ffc629"),
    to: color("Background to", "#d63c34"),
    padding: range("Space around", 8, 2, 25, { unit: "%" }),
    radius: range("Corners", 2, 0, 8, { unit: "%" }),
    shadow: flag("Shadow", true),
    bar: flag("Window bar", true),
  },
  process({ image, width, height }, v) {
    const pad = (Math.max(width, height) * v.padding) / 100;
    const bar = v.bar ? Math.max(28, width * 0.035) : 0;
    const radius = (width * v.radius) / 100;
    const { canvas, context } = makeCanvas(width + pad * 2, height + bar + pad * 2);
    const gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, v.from);
    gradient.addColorStop(1, v.to);
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);
    const frame = new Path2D();
    frame.roundRect(pad, pad, width, height + bar, radius);
    if (v.shadow) {
      context.shadowColor = "rgb(0 0 0 / .4)";
      context.shadowBlur = pad * 0.6;
      context.shadowOffsetY = pad * 0.2;
    }
    context.fillStyle = "#f1efe9";
    context.fill(frame);
    context.shadowColor = "transparent";
    context.save();
    context.clip(frame);
    context.drawImage(image, pad, pad + bar);
    context.restore();
    ["#ff5f57", "#febc2e", "#28c840"].forEach((dot, index) => {
      if (!bar) return;
      context.fillStyle = dot;
      context.beginPath();
      context.arc(pad + Math.max(radius, bar * 0.6) + index * bar * 0.6, pad + bar / 2, bar * 0.18, 0, Math.PI * 2);
      context.fill();
    });
    return canvas;
  },
});
