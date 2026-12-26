"use client";

import { createImageTool } from "@/components/factories/image-tool";
import { flag, pick, range } from "@/components/kit";
import { makeCanvas } from "@/lib/image";

export default createImageTool({
  suffix: "rotated",
  options: {
    turn: pick("Turn", "90", { "0": "0°", "90": "90°", "180": "180°", "270": "270°" }),
    tilt: range("Straighten", 0, -45, 45, { step: 0.5, unit: "°" }),
    flipX: flag("Flip left to right"),
    flipY: flag("Flip upside down"),
  },
  process({ image, width, height }, { turn, tilt, flipX, flipY }) {
    const angle = ((Number(turn) + tilt) * Math.PI) / 180;
    const sin = Math.abs(Math.sin(angle));
    const cos = Math.abs(Math.cos(angle));
    const { canvas, context } = makeCanvas(width * cos + height * sin, width * sin + height * cos);
    context.translate(canvas.width / 2, canvas.height / 2);
    context.rotate(angle);
    context.scale(flipX ? -1 : 1, flipY ? -1 : 1);
    context.drawImage(image, -width / 2, -height / 2);
    return canvas;
  },
});
