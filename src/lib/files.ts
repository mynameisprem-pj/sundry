export interface Output {
  name: string;
  blob: Blob;
}

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
  "image/bmp": "bmp",
  "image/avif": "avif",
  "application/pdf": "pdf",
};

export const extensionFor = (mime: string) => EXTENSIONS[mime] ?? mime.split("/")[1]?.split(/[;+]/)[0] ?? "bin";

export const baseName = (name: string) => name.replace(/\.[^.]+$/, "") || "file";

/** photo.png + "cropped" + "jpg" becomes photo-cropped.jpg */
export const renamed = (name: string, suffix: string, extension: string) =>
  `${baseName(name)}${suffix ? `-${suffix}` : ""}.${extension}`;

export function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export const saveText = (text: string, name: string, type = "text/plain") =>
  saveBlob(new Blob([text], { type: `${type};charset=utf-8` }), name);

export async function zipOutputs(outputs: Output[]): Promise<Blob> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const used = new Set<string>();
  for (const { name, blob } of outputs) {
    let unique = name;
    for (let i = 2; used.has(unique); i++) unique = name.replace(/(\.[^.]+)?$/, `-${i}$1`);
    used.add(unique);
    zip.file(unique, blob);
  }
  return zip.generateAsync({ type: "blob" });
}

export const readAsDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("The file could not be read"));
    reader.readAsDataURL(blob);
  });

export function dataUrlToBlob(url: string): Blob {
  const match = /^data:([^;,]*)(;base64)?,([\s\S]*)$/.exec(url.trim());
  if (!match) throw new Error("This is not a data URL");
  const [, mime, base64, body] = match;
  const binary = base64 ? atob(body.replace(/\s/g, "")) : decodeURIComponent(body);
  return new Blob([Uint8Array.from(binary, (c) => c.charCodeAt(0))], { type: mime || "text/plain" });
}
