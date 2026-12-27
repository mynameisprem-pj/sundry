"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { pick } from "@/components/kit";
import { mp4, VIDEO_ACCEPT } from "@/lib/ffmpeg";
import { renamed } from "@/lib/files";
import { even, renderVideo, smallerBitrate, VideoError } from "@/lib/video";

const strength = { "24": "high", "28": "medium", "33": "low" } as const;

export default createFileTool({
  accept: VIDEO_ACCEPT,
  dropLabel: "Choose a video",
  action: "Compress video",
  compareSize: true,
  options: {
    crf: pick("How small", "28", { "24": "Light", "28": "Smaller", "33": "Smallest" }),
    height: pick("Picture size", "0", { "0": "Keep", "1080": "1080p", "720": "720p", "480": "480p" }),
  },
  note: "This happens on your device and uses its video hardware where the browser allows it. Keep the tab open.",
  async run([file], { crf, height }, report) {
    const limit = height === "0" ? "ih" : `min(ih\\,${height})`;
    const small = "This video is already as small as this setting can make it. Try a stronger one, or keep your original.";
    const output = await renderVideo({
      file,
      name: renamed(file.name, "small", "mp4"),
      picture(info) {
        const scale = height === "0" ? 1 : Math.min(1, Number(height) / info.height);
        const size = { width: even(info.width * scale), height: even(info.height * scale) };
        const bitrate = smallerBitrate(info, strength[crf], size);
        if (!bitrate) throw new VideoError(small);
        return { ...size, fit: "fill", bitrate };
      },
      slow: (input) => ["-i", input, "-vf", `scale=-2:trunc(${limit}/2)*2`, ...mp4(Number(crf))],
      report,
    });
    if (output.blob.size >= file.size) throw new Error(small);
    return [output];
  },
});
