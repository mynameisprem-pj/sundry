import { makeCanvas } from "./image";

/** Cuts away the empty space around a drawing. */
export function trimCanvas(source: HTMLCanvasElement, margin = 0): HTMLCanvasElement {
  const { width, height } = source;
  const { data } = source.getContext("2d")!.getImageData(0, 0, width, height);
  let [left, top, right, bottom] = [width, height, -1, -1];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (data[(y * width + x) * 4 + 3]) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = y;
      }
  if (right < 0) return source;
  const { canvas, context } = makeCanvas(right - left + 1 + margin * 2, bottom - top + 1 + margin * 2);
  context.drawImage(source, margin - left, margin - top);
  return canvas;
}
