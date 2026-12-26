"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { num } from "@/components/kit";
import { EVEN, mp4, runFfmpeg } from "@/lib/ffmpeg";
import { renamed } from "@/lib/files";

export default createFileTool({
  accept: "image/gif",
  dropLabel: "Choose a GIF",
  action: "Make video",
  options: { loops: num("Play it how many times", 1, { min: 1, max: 20, step: 1 }) },
  compareSize: true,
  async run([file], { loops }, report) {
    const repeat = Math.min(20, Math.max(1, Math.floor(loops) || 1)) - 1;
    return [await runFfmpeg({ inputs: [file], args: ([name]) => ["-stream_loop", String(repeat), "-i", name, "-vf", EVEN, ...mp4()], name: renamed(file.name, "", "mp4"), type: "video/mp4", report })];
  },
});
