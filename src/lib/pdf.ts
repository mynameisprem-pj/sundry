import type { PDFDocument } from "@cantoo/pdf-lib";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { makeCanvas, toBlob } from "./image";
import type { Output } from "./files";

export const PDF_ACCEPT = ".pdf,application/pdf";

export const pdfLib = () => import("@cantoo/pdf-lib");

export async function openPdf(file: File): Promise<PDFDocument> {
  const { PDFDocument } = await pdfLib();
  try {
    return await PDFDocument.load(await file.arrayBuffer());
  } catch (error) {
    if (/encrypt|password/i.test(String(error))) throw new Error(`${file.name} is locked. Open it with "Unlock PDF" first.`);
    throw new Error(`${file.name} could not be opened. It may be damaged.`);
  }
}

export async function pdfOutput(doc: PDFDocument, name: string): Promise<Output> {
  const bytes = await doc.save();
  return { name, blob: new Blob([bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" }) };
}

/** Opens a PDF for reading and drawing. */
export async function readPdf(file: File, password?: string): Promise<PDFDocumentProxy> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/vendor/pdfjs/pdf.worker.min.mjs";
  try {
    return await pdfjs.getDocument({
      data: new Uint8Array(await file.arrayBuffer()),
      password,
      cMapUrl: "/vendor/pdfjs/cmaps/",
      cMapPacked: true,
      standardFontDataUrl: "/vendor/pdfjs/standard_fonts/",
      wasmUrl: "/vendor/pdfjs/wasm/",
    }).promise;
  } catch (error) {
    if (/password/i.test(String((error as Error).name))) {
      throw new Error(password ? "That password did not work." : `${file.name} is locked. Open it with "Unlock PDF" first.`);
    }
    throw new Error(`${file.name} could not be opened. It may be damaged.`);
  }
}

export async function drawPage(doc: PDFDocumentProxy, number: number, scale: number) {
  const page = await doc.getPage(number);
  const viewport = page.getViewport({ scale });
  const { canvas, context } = makeCanvas(viewport.width, viewport.height);
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvas, canvasContext: context, viewport }).promise;
  const size = page.getViewport({ scale: 1 });
  page.cleanup();
  return { canvas, width: size.width, height: size.height };
}

interface RasterOptions {
  dpi: number;
  quality: number;
  password?: string;
  onProgress: (value: number) => void;
  edit?: (canvas: HTMLCanvasElement) => void;
}

/** Rebuilds a PDF from pictures of its pages. */
export async function rasterise(file: File, { dpi, quality, password, onProgress, edit }: RasterOptions): Promise<PDFDocument> {
  const { PDFDocument } = await pdfLib();
  const source = await readPdf(file, password);
  const target = await PDFDocument.create();
  for (let number = 1; number <= source.numPages; number++) {
    const { canvas, width, height } = await drawPage(source, number, dpi / 72);
    edit?.(canvas);
    const picture = await target.embedJpg(await (await toBlob(canvas, "image/jpeg", quality)).arrayBuffer());
    target.addPage([width, height]).drawImage(picture, { x: 0, y: 0, width, height });
    onProgress(number / source.numPages);
  }
  await source.loadingTask.destroy();
  return target;
}
