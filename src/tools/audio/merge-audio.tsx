"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { pick } from "@/components/kit";
import { AUDIO_ACCEPT, audioChoices, audioFormats, runFfmpeg } from "@/lib/ffmpeg";

export default createFileTool({
  accept: AUDIO_ACCEPT,
  multiple: true,
  ordered: true,
  minFiles: 2,
  dropLabel: "Choose sound files",
  action: "Join audio",
  options: { format: pick("Save as", "mp3", audioChoices) },
  async run(files, { format }, report) {
    const { type, args } = audioFormats[format];
    const streams = files.map((_, i) => `[${i}:a:0]aresample=44100,aformat=channel_layouts=stereo[s${i}]`).join(";");
    const joined = files.map((_, i) => `[s${i}]`).join("");
    return [
      await runFfmpeg({
        inputs: files,
        args: (names) => [...names.flatMap((name) => ["-i", name]), "-filter_complex", `${streams};${joined}concat=n=${files.length}:v=0:a=1[out]`, "-map", "[out]", ...args],
        name: `joined.${format}`,
        type,
        report,
      }),
    ];
  },
});
