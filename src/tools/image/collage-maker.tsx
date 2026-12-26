"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { IMAGE_ACCEPT } from "@/components/factories/image-tool";
import { color, pick, range } from "@/components/kit";
import { heightOf, loadImage, makeCanvas, toBlob, widthOf } from "@/lib/image";

export default createFileTool({
  accept: IMAGE_ACCEPT,
  multiple: true,
  ordered: true,
  minFiles: 2,
  dropLabel: "Choose pictures",
  action: "Join pictures",
  options: {
    layout: pick("Layout", "row", { row: "Side by side", column: "Stacked", grid: "Grid" }),
    gap: range("Gap", 10, 0, 80, { unit: "px" }),
    color: color("Gap colour", "#ffffff"),
  },
  async run(files, { layout, gap, color: fill }) {
    const images = await Promise.all(files.map(loadImage));
    const cell = 800;
    let width: number;
    let height: number;
    let boxes: number[][];
    if (layout === "grid") {
      const columns = Math.ceil(Math.sqrt(images.length));
      const rows = Math.ceil(images.length / columns);
      width = columns * cell + (columns + 1) * gap;
      height = rows * cell + (rows + 1) * gap;
      boxes = images.map((_, i) => [gap + (i % columns) * (cell + gap), gap + Math.floor(i / columns) * (cell + gap), cell, cell]);
    } else {
      const across = layout === "row";
      const ratios = images.map((image) => (across ? widthOf(image) / heightOf(image) : heightOf(image) / widthOf(image)));
      let offset = gap;
      boxes = ratios.map((ratio) => {
        const length = cell * ratio;
        const box = across ? [offset, gap, length, cell] : [gap, offset, cell, length];
        offset += length + gap;
        return box;
      });
      width = across ? offset : cell + gap * 2;
      height = across ? cell + gap * 2 : offset;
    }
    const { canvas, context } = makeCanvas(width, height);
    context.fillStyle = fill;
    context.fillRect(0, 0, width, height);
    images.forEach((image, i) => {
      const [x, y, w, h] = boxes[i];
      const scale = Math.max(w / widthOf(image), h / heightOf(image));
      const sw = w / scale;
      const sh = h / scale;
      context.drawImage(image, (widthOf(image) - sw) / 2, (heightOf(image) - sh) / 2, sw, sh, x, y, w, h);
    });
    return [{ name: "collage.jpg", blob: await toBlob(canvas, "image/jpeg") }];
  },
});
