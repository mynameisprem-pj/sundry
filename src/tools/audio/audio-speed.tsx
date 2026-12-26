"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { range } from "@/components/kit";
import { AUDIO_ACCEPT, audioFormats, runFfmpeg, tempo } from "@/lib/ffmpeg";
import { renamed } from "@/lib/files";

export default createFileTool({
  accept: AUDIO_ACCEPT,
  dropLabel: "Choose a sound file",
  action: "Change it",
  options: {
    speed: range("Speed", 1, 0.5, 3, { step: 0.05, unit: "×" }),
    pitch: range("Pitch", 0, -12, 12, { unit: " semitones" }),
  },
  async run([file], { speed, pitch }, report) {
    const shift = 2 ** (pitch / 12);
    // Playing samples faster raises the pitch and the speed, then tempo puts the speed right.
    const filter = `aresample=44100,asetrate=${Math.round(44100 * shift)},aresample=44100,${tempo(speed / shift)}`;
    return [await runFfmpeg({ inputs: [file], args: ([name]) => ["-i", name, "-vn", "-af", filter, ...audioFormats.mp3.args], name: renamed(file.name, "changed", "mp3"), type: "audio/mpeg", report })];
  },
});
