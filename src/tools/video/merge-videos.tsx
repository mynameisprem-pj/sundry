"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { pick } from "@/components/kit";
import { mp4, runFfmpeg, VIDEO_ACCEPT } from "@/lib/ffmpeg";
import { bitrateFor, tryHardware } from "@/lib/video";

const sizes = { wide: [1280, 720], tall: [720, 1280], square: [1080, 1080] } as const;

export default createFileTool({
  accept: VIDEO_ACCEPT,
  multiple: true,
  ordered: true,
  minFiles: 2,
  dropLabel: "Choose videos",
  action: "Join videos",
  options: { shape: pick("Final shape", "wide", { wide: "Wide", tall: "Tall", square: "Square" }) },
  async run(files, { shape }, report) {
    const [w, h] = sizes[shape];
    const type = "video/mp4";
    const parts: Blob[] = [];
    const silence = ["-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo"];
    const sound = ["-shortest", "-ar", "44100", "-ac", "2"];

    // Every clip must come from the same encoder to be joined, so it is all or nothing.
    const pictures: Blob[] = [];
    for (const [index, file] of files.entries()) {
      const made = await tryHardware({
        file,
        name: "picture.mp4",
        sound: "none",
        picture: () => ({ width: w, height: h, fit: "contain", frameRate: 30, bitrate: bitrateFor({ width: w, height: h, frameRate: 30 }, "high") }),
        report: (_, value) => report(`Preparing clip ${index + 1} of ${files.length}`, value),
      });
      if (!made) break;
      pictures.push(new File([made.blob], "picture.mp4"));
    }
    const quick = pictures.length === files.length;

    // Bring every clip to the same size, rate and sound first, so different phones and apps mix cleanly.
    for (const [index, file] of files.entries()) {
      const { blob } = await runFfmpeg({
        inputs: quick ? [pictures[index], file] : [file],
        args: ([name, original]) =>
          quick
            ? ["-i", name, "-i", original, ...silence, "-map", "0:v:0", "-map", "1:a:0?", "-map", "2:a", ...sound, "-c:v", "copy", "-c:a", "aac", "-b:a", "128k"]
            : [
                ...["-i", name, ...silence],
                ...["-filter_complex", `[0:v]scale=${w}:${h}:force_original_aspect_ratio=decrease,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30[v]`],
                // Use the clip's own sound if it has any, otherwise silence.
                ...["-map", "[v]", "-map", "0:a:0?", "-map", "1:a", ...sound, ...mp4()],
              ],
        name: "part.mp4",
        type,
        report: (_, value) => report(`Preparing clip ${index + 1} of ${files.length}`, value),
      });
      parts.push(new File([blob], `part${index}.mp4`));
    }
    return [
      await runFfmpeg({
        inputs: parts,
        extra: { "list.txt": parts.map((_, index) => `file 'in${index}.mp4'`).join("\n") },
        args: () => ["-f", "concat", "-safe", "0", "-i", "list.txt", "-map", "0:v:0", "-map", "0:a:0", "-c", "copy", "-movflags", "+faststart"],
        name: "joined.mp4",
        type,
        report,
      }),
    ];
  },
});
