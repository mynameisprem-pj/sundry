"use client";

import { createImageTool } from "@/components/factories/image-tool";
import { color, pick, range } from "@/components/kit";
import { personMask } from "@/lib/segment";
import { eraseColour } from "@/lib/pixels";
import { drawScaled, makeCanvas } from "@/lib/image";

export default createImageTool({
  suffix: "no-background",
  type: "image/png",
  options: {
    subject: pick("What is in the picture", "person", { person: "People", plain: "Object on a plain background" }),
    tolerance: range("How much to erase", 18, 2, 60, { when: (v) => v.subject === "plain", hint: "Raise it if some background is left." }),
    edge: range("Edge", 50, 10, 90, { unit: "%", when: (v) => v.subject === "person", hint: "Higher trims closer to the person." }),
    fill: pick("New background", "none", { none: "Transparent", color: "Colour" }),
    color: color("Background colour", "#ffffff", { when: (v) => v.fill === "color" }),
  },
  async process({ image, width, height }, v) {
    const { canvas, context } = drawScaled(image, width, height);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    if (v.subject === "plain") eraseColour(pixels, v.tolerance);
    else {
      const mask = await personMask(image, canvas.width, canvas.height);
      const middle = v.edge / 100;
      for (let i = 0; i < mask.length; i++) {
        const soft = Math.min(1, Math.max(0, (mask[i] - middle) / 0.2 + 0.5));
        pixels.data[i * 4 + 3] *= soft;
      }
    }
    context.putImageData(pixels, 0, 0);
    if (v.fill === "none") return canvas;
    const filled = makeCanvas(canvas.width, canvas.height);
    filled.context.fillStyle = v.color;
    filled.context.fillRect(0, 0, canvas.width, canvas.height);
    filled.context.drawImage(canvas, 0, 0);
    return filled.canvas;
  },
});
