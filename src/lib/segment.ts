import type { ImageSegmenter } from "@mediapipe/tasks-vision";

let ready: Promise<ImageSegmenter> | null = null;

async function load(): Promise<ImageSegmenter> {
  const { FilesetResolver, ImageSegmenter } = await import("@mediapipe/tasks-vision");
  const files = await FilesetResolver.forVisionTasks("/vendor/mediapipe");
  return ImageSegmenter.createFromOptions(files, {
    baseOptions: { modelAssetPath: "/models/selfie_segmenter.tflite", delegate: "CPU" },
    runningMode: "IMAGE",
    outputConfidenceMasks: true,
    outputCategoryMask: false,
  });
}

/** How sure the model is that each pixel belongs to a person, from 0 to 1. */
export async function personMask(image: HTMLImageElement, width: number, height: number): Promise<Float32Array> {
  ready ??= load();
  let segmenter: ImageSegmenter;
  try {
    segmenter = await ready;
  } catch {
    ready = null;
    throw new Error("The background model did not load. Check your connection and try again.");
  }
  const result = segmenter.segment(image);
  const mask = result.confidenceMasks?.at(-1);
  if (!mask) throw new Error("No person was found in this picture");
  const source = mask.getAsFloat32Array();
  const scaled = resample(source, mask.width, mask.height, width, height);
  result.close();
  return scaled;
}

function resample(source: Float32Array, sw: number, sh: number, width: number, height: number): Float32Array {
  if (sw === width && sh === height) return source.slice();
  const out = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    const fy = Math.max(0, ((y + 0.5) * sh) / height - 0.5);
    const y0 = Math.floor(fy);
    const y1 = Math.min(sh - 1, y0 + 1);
    for (let x = 0; x < width; x++) {
      const fx = Math.max(0, ((x + 0.5) * sw) / width - 0.5);
      const x0 = Math.floor(fx);
      const x1 = Math.min(sw - 1, x0 + 1);
      const top = source[y0 * sw + x0] * (1 - fx + x0) + source[y0 * sw + x1] * (fx - x0);
      const bottom = source[y1 * sw + x0] * (1 - fx + x0) + source[y1 * sw + x1] * (fx - x0);
      out[y * width + x] = top * (1 - fy + y0) + bottom * (fy - y0);
    }
  }
  return out;
}
