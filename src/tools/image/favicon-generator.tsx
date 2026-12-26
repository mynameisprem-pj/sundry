"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { IMAGE_ACCEPT } from "@/components/factories/image-tool";
import { buildIco } from "@/lib/ico";
import { heightOf, loadImage, makeCanvas, toBlob, widthOf } from "@/lib/image";

export default createFileTool({
  accept: IMAGE_ACCEPT,
  action: "Make icons",
  dropLabel: "Choose a logo",
  note: "Square pictures work best. You get favicon.ico plus PNG icons for phones and home screens.",
  async run([file]) {
    const image = await loadImage(file);
    const draw = (size: number) => {
      const { canvas, context } = makeCanvas(size, size);
      const scale = Math.min(size / widthOf(image), size / heightOf(image));
      const [w, h] = [widthOf(image) * scale, heightOf(image) * scale];
      context.drawImage(image, (size - w) / 2, (size - h) / 2, w, h);
      return toBlob(canvas);
    };
    const small = await Promise.all([16, 32, 48].map(async (size) => ({ size, data: new Uint8Array(await (await draw(size)).arrayBuffer()) })));
    return [
      { name: "favicon.ico", blob: new Blob([buildIco(small)], { type: "image/x-icon" }) },
      ...(await Promise.all(
        [["favicon-32.png", 32], ["apple-touch-icon.png", 180], ["icon-192.png", 192], ["icon-512.png", 512]].map(async ([name, size]) => ({ name: String(name), blob: await draw(Number(size)) })),
      )),
    ];
  },
});
