"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { runFfmpeg, VIDEO_ACCEPT } from "@/lib/ffmpeg";
import { renamed } from "@/lib/files";

export default createFileTool({
  accept: VIDEO_ACCEPT,
  dropLabel: "Choose a video",
  action: "Remove the sound",
  async run([file], _, report) {
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "mp4";
    return [await runFfmpeg({ inputs: [file], args: ([name]) => ["-i", name, "-map", "0:v:0", "-c", "copy"], name: renamed(file.name, "muted", extension), type: file.type || "video/mp4", report })];
  },
});
