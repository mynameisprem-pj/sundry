"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { pick } from "@/components/kit";
import { mp4, VIDEO_ACCEPT } from "@/lib/ffmpeg";
import { renamed } from "@/lib/files";
import { blurredEdges, renderVideo, steadyBitrate } from "@/lib/video";

const shapes = { story: [720, 1280], square: [1080, 1080], portrait: [864, 1080], wide: [1280, 720] } as const;

export default createFileTool({
  accept: VIDEO_ACCEPT,
  dropLabel: "Choose a video",
  action: "Change shape",
  options: {
    shape: pick("Shape", "story", { story: "Story or Reel 9:16", square: "Square 1:1", portrait: "Portrait 4:5", wide: "Wide 16:9" }),
    fit: pick("Fit", "blur", { blur: "Blurred edges", bars: "Black bars", crop: "Crop to fill" }),
  },
  async run([file], { shape, fit }, report) {
    const [w, h] = shapes[shape];
    const filter = {
      crop: `scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h}`,
      bars: `scale=${w}:${h}:force_original_aspect_ratio=decrease,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2`,
      // Blur a tiny copy and enlarge it. It looks the same and is many times faster.
      blur: `split[a][b];[a]scale=${w / 8}:${h / 8}:force_original_aspect_ratio=increase,crop=${w / 8}:${h / 8},boxblur=4:2,scale=${w}:${h}[bg];[b]scale=${w}:${h}:force_original_aspect_ratio=decrease[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2`,
    }[fit];
    return [
      await renderVideo({
        file,
        name: renamed(file.name, shape, "mp4"),
        picture: (info) => ({
          bitrate: steadyBitrate(info, { width: w, height: h }),
          ...(fit === "blur" ? { process: blurredEdges(w, h), processedWidth: w, processedHeight: h } : { width: w, height: h, fit: fit === "crop" ? "cover" : "contain" }),
        }),
        slow: (input) => ["-i", input, "-vf", `${filter},setsar=1`, ...mp4()],
        report,
      }),
    ];
  },
});
