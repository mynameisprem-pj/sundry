"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { pick } from "@/components/kit";
import { EVEN, mp4, VIDEO_ACCEPT } from "@/lib/ffmpeg";
import { renamed } from "@/lib/files";
import { even, renderVideo, steadyBitrate } from "@/lib/video";

const filters = { right: "transpose=1", left: "transpose=2", over: "hflip,vflip", mirror: "hflip" };
const turns = { right: { rotate: 90 }, left: { rotate: 270 }, over: { rotate: 180 }, mirror: { flip: true } } as const;

export default createFileTool({
  accept: VIDEO_ACCEPT,
  dropLabel: "Choose a video",
  action: "Turn video",
  options: { turn: pick("Turn", "right", { right: "Right", left: "Left", over: "Upside down", mirror: "Mirror" }) },
  run: async ([file], { turn }, report) => [
    await renderVideo({
      file,
      name: renamed(file.name, "turned", "mp4"),
      picture: (info) => {
        const [width, height] = turn === "right" || turn === "left" ? [info.height, info.width] : [info.width, info.height];
        return { ...turns[turn], width: even(width), height: even(height), fit: "fill", bitrate: steadyBitrate(info) };
      },
      slow: (input) => ["-i", input, "-vf", `${filters[turn]},${EVEN}`, ...mp4(21)],
      report,
    }),
  ],
});
