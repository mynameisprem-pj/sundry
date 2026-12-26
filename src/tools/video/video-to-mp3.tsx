"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { pick } from "@/components/kit";
import { audioChoices, audioFormats, runFfmpeg, VIDEO_ACCEPT } from "@/lib/ffmpeg";
import { renamed } from "@/lib/files";

export default createFileTool({
  accept: VIDEO_ACCEPT,
  dropLabel: "Choose a video",
  action: "Get the sound",
  options: { format: pick("Save as", "mp3", audioChoices) },
  async run([file], { format }, report) {
    const { type, args } = audioFormats[format];
    return [await runFfmpeg({ inputs: [file], args: ([name]) => ["-i", name, "-vn", ...args], name: renamed(file.name, "", format), type, report })];
  },
});
