"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { num, pick } from "@/components/kit";
import { runFfmpeg, VIDEO_ACCEPT } from "@/lib/ffmpeg";
import { renamed } from "@/lib/files";

export default createFileTool({
  accept: VIDEO_ACCEPT,
  dropLabel: "Choose a video",
  action: "Make GIF",
  options: {
    start: num("Start at", 0, { min: 0, unit: "sec" }),
    length: num("Length", 5, { min: 0.1, max: 30, unit: "sec" }),
    width: pick("Width", "480", { "320": "320 px", "480": "480 px", "640": "640 px" }),
    fps: pick("Smoothness", "12", { "8": "Low", "12": "Good", "20": "High" }),
  },
  note: "GIFs grow quickly. Keep them short.",
  async run([file], { start, length, width, fps }, report) {
    if (!(start >= 0 && length > 0 && length <= 30)) throw new Error("Choose a length up to 30 seconds.");
    return [
      await runFfmpeg({
        inputs: [file],
        args: ([name]) => ["-ss", String(start), "-t", String(length), "-i", name, "-vf", `fps=${fps},scale=${width}:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4`, "-loop", "0"],
        name: renamed(file.name, "", "gif"),
        type: "image/gif",
        report,
      }),
    ];
  },
});
