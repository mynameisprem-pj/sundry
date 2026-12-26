"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { IMAGE_ACCEPT } from "@/components/factories/image-tool";
import { flag, range } from "@/components/kit";
import { drawScaled, heightOf, loadImage, widthOf } from "@/lib/image";

const RAMP = " .:-=+*#%@";

export default createFileTool({
  accept: IMAGE_ACCEPT,
  action: "Turn into text art",
  options: { columns: range("Width", 100, 30, 240, { unit: " characters" }), invert: flag("For dark backgrounds") },
  note: "Paste the result somewhere with a fixed-width font.",
  async run([file], { columns, invert }) {
    const image = await loadImage(file);
    // Characters are about twice as tall as they are wide.
    const { canvas, context } = drawScaled(image, columns, (columns * heightOf(image)) / widthOf(image) / 2);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    const ramp = invert ? RAMP : [...RAMP].reverse().join("");
    let text = "";
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const i = (y * canvas.width + x) * 4;
        const alpha = data[i + 3] / 255;
        const light = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) * alpha + 255 * (1 - alpha);
        text += ramp[Math.min(ramp.length - 1, Math.floor((light / 256) * ramp.length))];
      }
      text += "\n";
    }
    return text;
  },
});
