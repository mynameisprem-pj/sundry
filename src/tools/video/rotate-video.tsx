"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { pick } from "@/components/kit";
import { EVEN, mp4, runFfmpeg, VIDEO_ACCEPT } from "@/lib/ffmpeg";
import { renamed } from "@/lib/files";

const filters = { right: "transpose=1", left: "transpose=2", over: "hflip,vflip", mirror: "hflip" };

export default createFileTool({
  accept: VIDEO_ACCEPT,
  dropLabel: "Choose a video",
  action: "Turn video",
  options: { turn: pick("Turn", "right", { right: "Right", left: "Left", over: "Upside down", mirror: "Mirror" }) },
  run: async ([file], { turn }, report) => [
    await runFfmpeg({ inputs: [file], args: ([name]) => ["-i", name, "-vf", `${filters[turn]},${EVEN}`, ...mp4(21)], name: renamed(file.name, "turned", "mp4"), type: "video/mp4", report }),
  ],
});
