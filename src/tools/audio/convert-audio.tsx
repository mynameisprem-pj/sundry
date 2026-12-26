"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { pick } from "@/components/kit";
import { AUDIO_ACCEPT, audioChoices, audioFormats, runFfmpeg } from "@/lib/ffmpeg";
import { renamed, type Output } from "@/lib/files";

export default createFileTool({
  accept: AUDIO_ACCEPT,
  multiple: true,
  dropLabel: "Choose sound files",
  action: "Convert audio",
  options: {
    format: pick("Convert to", "mp3", audioChoices),
    bitrate: pick("Quality", "192k", { "96k": "Small", "192k": "Good", "320k": "Best" }, { when: (v) => v.format !== "wav" && v.format !== "flac" }),
  },
  async run(files, { format, bitrate }, report) {
    const { type, args } = audioFormats[format];
    const outputs: Output[] = [];
    for (const file of files) {
      const quality = format === "wav" || format === "flac" ? [] : ["-b:a", bitrate];
      outputs.push(await runFfmpeg({ inputs: [file], args: ([name]) => ["-i", name, "-vn", ...args, ...quality], name: renamed(file.name, "", format), type, report }));
    }
    return outputs;
  },
});
