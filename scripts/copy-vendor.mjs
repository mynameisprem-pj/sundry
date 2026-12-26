/**
 * Copies the WebAssembly engines from node_modules into public/vendor so the
 * app serves them itself instead of loading them from a third-party CDN.
 */
import { cp, mkdir } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const modules = join(root, "node_modules");
const vendor = join(root, "public", "vendor");

const files = {
  ffmpeg: [
    "@ffmpeg/core/dist/esm/ffmpeg-core.js",
    "@ffmpeg/core/dist/esm/ffmpeg-core.wasm",
    "@ffmpeg/ffmpeg/dist/esm/worker.js",
    "@ffmpeg/ffmpeg/dist/esm/const.js",
    "@ffmpeg/ffmpeg/dist/esm/errors.js",
    "@ffmpeg/ffmpeg/dist/esm/utils.js",
  ],
  pdfjs: [
    "pdfjs-dist/build/pdf.worker.min.mjs",
    "pdfjs-dist/cmaps",
    "pdfjs-dist/standard_fonts",
    "pdfjs-dist/wasm",
  ],
  tesseract: [
    "tesseract.js/dist/worker.min.js",
    "tesseract.js-core/tesseract-core-lstm.wasm.js",
    "tesseract.js-core/tesseract-core-simd-lstm.wasm.js",
    "tesseract.js-core/tesseract-core-relaxedsimd-lstm.wasm.js",
    "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
  ],
  mediapipe: [
    "@mediapipe/tasks-vision/wasm/vision_wasm_internal.js",
    "@mediapipe/tasks-vision/wasm/vision_wasm_internal.wasm",
  ],
};

for (const [folder, sources] of Object.entries(files)) {
  const target = join(vendor, folder);
  await mkdir(target, { recursive: true });
  for (const source of sources) {
    await cp(join(modules, source), join(target, basename(source)), { recursive: true });
  }
}
console.log("Copied engines to public/vendor");
