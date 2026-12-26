"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { AUDIO_ACCEPT, audioFormats, runFfmpeg } from "@/lib/ffmpeg";
import { renamed } from "@/lib/files";

export default createFileTool({
  accept: AUDIO_ACCEPT,
  dropLabel: "Choose a sound file",
  action: "Play it backwards",
  run: async ([file], _, report) => [
    await runFfmpeg({ inputs: [file], args: ([name]) => ["-i", name, "-vn", "-af", "areverse", ...audioFormats.mp3.args], name: renamed(file.name, "reversed", "mp3"), type: "audio/mpeg", report }),
  ],
});
