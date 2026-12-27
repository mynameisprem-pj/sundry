"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { pick } from "@/components/kit";
import { EVEN, mp4, runFfmpeg, VIDEO_ACCEPT } from "@/lib/ffmpeg";
import { renamed } from "@/lib/files";
import { even, renderVideo, steadyBitrate } from "@/lib/video";

const formats = {
  mp4: { type: "video/mp4", args: mp4(21) },
  mov: { type: "video/quicktime", args: mp4(21) },
  mkv: { type: "video/x-matroska", args: ["-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-pix_fmt", "yuv420p", "-c:a", "aac"] },
  webm: { type: "video/webm", args: ["-c:v", "libvpx", "-b:v", "2M", "-crf", "18", "-deadline", "realtime", "-cpu-used", "5", "-c:a", "libvorbis"] },
  avi: { type: "video/x-msvideo", args: ["-c:v", "mpeg4", "-q:v", "4", "-c:a", "libmp3lame"] },
};

export default createFileTool({
  accept: VIDEO_ACCEPT,
  dropLabel: "Choose a video",
  action: "Convert video",
  options: { format: pick("Convert to", "mp4", { mp4: "MP4", webm: "WebM", mov: "MOV", mkv: "MKV", avi: "AVI" }) },
  note: "MP4 plays on almost everything.",
  async run([file], { format }, report) {
    const { type, args } = formats[format];
    const name = renamed(file.name, "converted", format);
    const slow = (input: string) => ["-i", input, "-vf", EVEN, ...args];
    if (format === "avi") return [await runFfmpeg({ inputs: [file], args: ([input]) => slow(input), name, type, report })];
    const needed = format === "webm" ? "vp9" : "avc";
    return [
      await renderVideo({
        file,
        name,
        format,
        picture: (info) => {
          const size = { width: even(info.width), height: even(info.height) };
          // Video that is already in the right form is copied, which is instant and loses nothing.
          return info.codec === needed && size.width === info.width && size.height === info.height ? {} : { ...size, fit: "fill", bitrate: steadyBitrate(info) };
        },
        slow,
        report,
      }),
    ];
  },
});
