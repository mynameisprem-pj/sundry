/** Packs PNG images into a Windows .ico file. */
export function buildIco(images: { size: number; data: Uint8Array }[]): Uint8Array<ArrayBuffer> {
  const header = 6 + images.length * 16;
  const out = new Uint8Array(header + images.reduce((sum, { data }) => sum + data.length, 0));
  const view = new DataView(out.buffer);
  view.setUint16(2, 1, true);
  view.setUint16(4, images.length, true);
  let offset = header;
  images.forEach(({ size, data }, index) => {
    const entry = 6 + index * 16;
    out[entry] = size >= 256 ? 0 : size;
    out[entry + 1] = size >= 256 ? 0 : size;
    view.setUint16(entry + 4, 1, true);
    view.setUint16(entry + 6, 32, true);
    view.setUint32(entry + 8, data.length, true);
    view.setUint32(entry + 12, offset, true);
    out.set(data, offset);
    offset += data.length;
  });
  return out;
}
