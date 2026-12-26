"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { pick } from "@/components/kit";
import { mp4, runFfmpeg, VIDEO_ACCEPT } from "@/lib/ffmpeg";
import { renamed } from "@/lib/files";

export default createFileTool({
  accept: VIDEO_ACCEPT,
  dropLabel: "Choose a video",
  action: "Compress video",
  compareSize: true,
  options: {
    crf: pick("How small", "28", { "24": "Light", "28": "Smaller", "33": "Smallest" }),
    height: pick("Picture size", "0", { "0": "Keep", "1080": "1080p", "720": "720p", "480": "480p" }),
  },
  note: "This happens on your device, so long videos take a while. Keep the tab open.",
  async run([file], { crf, height }, report) {
    const limit = height === "0" ? "ih" : `min(ih\\,${height})`;
    const output = await runFfmpeg({
      inputs: [file],
      args: ([name]) => ["-i", name, "-vf", `scale=-2:trunc(${limit}/2)*2`, ...mp4(Number(crf))],
      name: renamed(file.name, "small", "mp4"),
      type: "video/mp4",
      report,
    });
    if (output.blob.size >= file.size) throw new Error("This video is already as small as this setting can make it. Try a stronger one, or keep your original.");
    return [output];
  },
});
