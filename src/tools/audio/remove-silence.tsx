"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { range } from "@/components/kit";
import { AUDIO_ACCEPT, audioFormats, runFfmpeg } from "@/lib/ffmpeg";
import { renamed } from "@/lib/files";

export default createFileTool({
  accept: AUDIO_ACCEPT,
  dropLabel: "Choose a sound file",
  action: "Remove silence",
  options: {
    level: range("Count as silence below", -40, -70, -20, { unit: " dB", hint: "Raise it for noisy recordings." }),
    keep: range("Leave gaps of", 0.4, 0, 2, { step: 0.1, unit: " s" }),
  },
  run: async ([file], { level, keep }, report) => [
    await runFfmpeg({
      inputs: [file],
      args: ([name]) => ["-i", name, "-vn", "-af", `silenceremove=start_periods=1:start_threshold=${level}dB:stop_periods=-1:stop_duration=${Math.max(keep, 0.05)}:stop_threshold=${level}dB`, ...audioFormats.mp3.args],
      name: renamed(file.name, "tight", "mp3"),
      type: "audio/mpeg",
      report,
    }),
  ],
});
