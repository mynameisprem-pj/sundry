export interface Pixels {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

export const toHex = (r: number, g: number, b: number) => `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

/**
 * Clears the background by spreading in from the edges, so a matching colour
 * inside the object is left alone.
 */
export function eraseColour({ data, width, height }: Pixels, tolerance: number) {
  const limit = (tolerance / 100) * 441.7;
  const corners = [0, width - 1, (height - 1) * width, height * width - 1];
  const target = [0, 1, 2].map((channel) => corners.map((i) => data[i * 4 + channel]).sort((a, b) => a - b)[1]);
  const seen = new Uint8Array(width * height);
  const stack: number[] = [];
  const visit = (index: number) => {
    if (seen[index]) return;
    seen[index] = 1;
    const at = index * 4;
    const distance = Math.hypot(data[at] - target[0], data[at + 1] - target[1], data[at + 2] - target[2]);
    if (distance > limit * 1.35) return;
    if (distance > limit) {
      // Fade the last ring of pixels for a soft edge.
      data[at + 3] *= (distance - limit) / (limit * 0.35);
      return;
    }
    data[at + 3] = 0;
    stack.push(index);
  };
  for (let x = 0; x < width; x++) {
    visit(x);
    visit((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    visit(y * width);
    visit(y * width + width - 1);
  }
  while (stack.length) {
    const index = stack.pop()!;
    const x = index % width;
    if (x > 0) visit(index - 1);
    if (x < width - 1) visit(index + 1);
    if (index >= width) visit(index - width);
    if (index < width * (height - 1)) visit(index + width);
  }
}

/** The main colours in a picture, most common first, found by median cut. */
export function palette({ data }: Pick<Pixels, "data">, count: number): { hex: string; share: number }[] {
  const colours: number[][] = [];
  const step = Math.max(1, Math.floor(data.length / 4 / 20_000)) * 4;
  for (let i = 0; i < data.length; i += step) if (data[i + 3] > 128) colours.push([data[i], data[i + 1], data[i + 2]]);
  if (!colours.length) return [];
  const spread = (box: number[][], channel: number) => {
    let low = 255;
    let high = 0;
    for (const colour of box) {
      low = Math.min(low, colour[channel]);
      high = Math.max(high, colour[channel]);
    }
    return high - low;
  };
  const widest = (box: number[][]) => [0, 1, 2].map((channel) => ({ channel, size: spread(box, channel) })).sort((a, b) => b.size - a.size)[0];
  const boxes = [colours];
  while (boxes.length < count) {
    const target = boxes.map((box, index) => ({ index, ...widest(box) })).sort((a, b) => b.size * boxes[b.index].length - a.size * boxes[a.index].length)[0];
    if (!target.size) break;
    const box = boxes.splice(target.index, 1)[0].sort((a, b) => a[target.channel] - b[target.channel]);
    // Never split a run of equal values, or the same colour lands in both halves.
    let middle = box.length >> 1;
    const pivot = box[middle][target.channel];
    while (middle > 0 && box[middle - 1][target.channel] === pivot) middle--;
    if (!middle) while (box[middle][target.channel] === pivot) middle++;
    boxes.push(box.slice(0, middle), box.slice(middle));
  }
  return boxes
    .sort((a, b) => b.length - a.length)
    .map((box) => {
      const mean = [0, 1, 2].map((channel) => box.reduce((sum, colour) => sum + colour[channel], 0) / box.length);
      return { hex: toHex(mean[0], mean[1], mean[2]), share: box.length / colours.length };
    });
}
