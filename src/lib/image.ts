export type ImageFormat = "image/png" | "image/jpeg" | "image/webp";

const isHeic = (file: Blob & { name?: string }) => /hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name ?? "");

/** Opens any picture the browser can show, plus iPhone HEIC photos. */
export async function loadImage(file: Blob & { name?: string }): Promise<HTMLImageElement> {
  let source: Blob = file;
  if (isHeic(file)) {
    const { default: heic2any } = await import("heic2any");
    const converted = await heic2any({ blob: file, toType: "image/png" });
    source = Array.isArray(converted) ? converted[0] : converted;
  }
  const url = URL.createObjectURL(source);
  try {
    return await loadImageUrl(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function loadImageUrl(url: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
  } catch {
    throw new Error("This picture could not be opened. It may be damaged or in an unsupported format.");
  }
  // An SVG without a size reports 0 in some browsers.
  if (!image.naturalWidth) {
    image.width = 1024;
    image.height = 1024;
  }
  return image;
}

export const widthOf = (image: HTMLImageElement) => image.naturalWidth || image.width;
export const heightOf = (image: HTMLImageElement) => image.naturalHeight || image.height;

export function makeCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  if (canvas.width > 16384 || canvas.height > 16384) {
    throw new Error("That size is too large for the browser. Stay under 16,384 pixels per side.");
  }
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("The browser could not create a drawing surface");
  context.imageSmoothingQuality = "high";
  return { canvas, context };
}

export async function toBlob(canvas: HTMLCanvasElement, type: string = "image/png", quality = 0.92): Promise<Blob> {
  let source = canvas;
  if (type === "image/jpeg") {
    const flat = makeCanvas(canvas.width, canvas.height);
    flat.context.fillStyle = "#fff";
    flat.context.fillRect(0, 0, canvas.width, canvas.height);
    flat.context.drawImage(canvas, 0, 0);
    source = flat.canvas;
  }
  const blob = await new Promise<Blob | null>((resolve) => source.toBlob(resolve, type, quality));
  if (!blob) throw new Error("The browser could not save this picture");
  if (blob.type !== type) throw new Error(`This browser cannot save ${type.split("/")[1].toUpperCase()} files`);
  return blob;
}

export function drawScaled(image: CanvasImageSource, width: number, height: number) {
  const surface = makeCanvas(width, height);
  surface.context.drawImage(image, 0, 0, surface.canvas.width, surface.canvas.height);
  return surface;
}

/** Keeps the original format when the browser can write it, otherwise PNG. */
export const sameFormat = (file: File): ImageFormat =>
  file.type === "image/jpeg" || file.type === "image/webp" ? file.type : "image/png";
