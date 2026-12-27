"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { flag, range } from "@/components/kit";
import { EVEN, mp4, tempo, VIDEO_ACCEPT } from "@/lib/ffmpeg";
import { renamed } from "@/lib/files";
import { even, renderVideo, retime, steadyBitrate } from "@/lib/video";

export default createFileTool({
  accept: VIDEO_ACCEPT,
  dropLabel: "Choose a video",
  action: "Change speed",
  options: { speed: range("Speed", 2, 0.25, 4, { step: 0.25, unit: "×" }), mute: flag("Remove the sound") },
  run: async ([file], { speed, mute }, report) => [
    await renderVideo({
      file,
      name: renamed(file.name, `${speed}x`, "mp4"),
      speed,
      sound: mute ? "none" : { filter: tempo(speed) },
      picture: (info) => ({ width: even(info.width), height: even(info.height), fit: "fill", bitrate: steadyBitrate(info), process: retime(speed) }),
      slow: (input) => ["-i", input, "-vf", `setpts=PTS/${speed},${EVEN}`, ...(mute ? ["-an"] : ["-af", tempo(speed)]), ...mp4()],
      report,
    }),
  ],
});
