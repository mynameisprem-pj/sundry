"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { flag, range } from "@/components/kit";
import { EVEN, mp4, runFfmpeg, tempo, VIDEO_ACCEPT } from "@/lib/ffmpeg";
import { renamed } from "@/lib/files";

export default createFileTool({
  accept: VIDEO_ACCEPT,
  dropLabel: "Choose a video",
  action: "Change speed",
  options: { speed: range("Speed", 2, 0.25, 4, { step: 0.25, unit: "×" }), mute: flag("Remove the sound") },
  run: async ([file], { speed, mute }, report) => [
    await runFfmpeg({
      inputs: [file],
      args: ([name]) => ["-i", name, "-vf", `setpts=PTS/${speed},${EVEN}`, ...(mute ? ["-an"] : ["-af", tempo(speed)]), ...mp4()],
      name: renamed(file.name, `${speed}x`, "mp4"),
      type: "video/mp4",
      report,
    }),
  ],
});
