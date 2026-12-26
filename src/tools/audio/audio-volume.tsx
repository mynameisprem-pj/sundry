"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { pick, range } from "@/components/kit";
import { AUDIO_ACCEPT, audioFormats, runFfmpeg } from "@/lib/ffmpeg";
import { renamed } from "@/lib/files";

export default createFileTool({
  accept: AUDIO_ACCEPT,
  dropLabel: "Choose a sound file",
  action: "Change volume",
  options: {
    mode: pick("How", "even", { even: "Even out", manual: "By hand" }, { hint: "Even out makes quiet parts easier to hear without distortion." }),
    volume: range("Volume", 150, 10, 400, { step: 10, unit: "%", when: (v) => v.mode === "manual" }),
  },
  run: async ([file], { mode, volume }, report) => [
    await runFfmpeg({
      inputs: [file],
      args: ([name]) => ["-i", name, "-vn", "-af", mode === "even" ? "loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100" : `volume=${volume / 100},alimiter=limit=0.97`, ...audioFormats.mp3.args],
      name: renamed(file.name, "louder", "mp3"),
      type: "audio/mpeg",
      report,
    }),
  ],
});
