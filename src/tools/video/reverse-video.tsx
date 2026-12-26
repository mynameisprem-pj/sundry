"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { flag } from "@/components/kit";
import { mp4, runFfmpeg, VIDEO_ACCEPT } from "@/lib/ffmpeg";
import { renamed } from "@/lib/files";

export default createFileTool({
  accept: VIDEO_ACCEPT,
  dropLabel: "Choose a short video",
  action: "Play it backwards",
  options: { sound: flag("Reverse the sound too") },
  note: "Best for clips under 30 seconds, because the whole video has to fit in memory. Large videos are reduced to 720p.",
  run: async ([file], { sound }, report) => [
    await runFfmpeg({
      inputs: [file],
      args: ([name]) => ["-i", name, "-vf", "scale=-2:trunc(min(ih\\,720)/2)*2,reverse", ...(sound ? ["-af", "areverse"] : ["-an"]), ...mp4()],
      name: renamed(file.name, "reversed", "mp4"),
      type: "video/mp4",
      report,
    }),
  ],
});
