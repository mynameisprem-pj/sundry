import type { FFmpeg } from "@ffmpeg/ffmpeg";
import type { Output } from "./files";
import { withTimeLeft, type Report } from "./progress";

let engine: Promise<FFmpeg> | null = null;

async function load(): Promise<FFmpeg> {
  const { FFmpeg } = await import("@ffmpeg/ffmpeg");
  const ffmpeg = new FFmpeg();
  const base = `${location.origin}/vendor/ffmpeg`;
  await ffmpeg.load({ classWorkerURL: `${base}/worker.js`, coreURL: `${base}/ffmpeg-core.js`, wasmURL: `${base}/ffmpeg-core.wasm` });
  return ffmpeg;
}

export const MEDIA_LIMIT = 1024 ** 3;

interface Job {
  inputs: Blob[];
  /** Receives the input names and returns the ffmpeg arguments that go before the output name. */
  args: (names: string[]) => string[];
  name: string;
  type: string;
  report: Report;
  /** Extra text files, such as a list of clips to join. */
  extra?: Record<string, string>;
}

/** Runs one ffmpeg command in a background thread, on this device. */
export async function runFfmpeg({ inputs, args, name, type, report, extra = {} }: Job): Promise<Output> {
  if (inputs.reduce((sum, file) => sum + file.size, 0) > MEDIA_LIMIT) {
    throw new Error("That is more than 1 GB, which is too big for a browser. Trim it first or use a smaller file.");
  }
  report("Starting the media engine (32 MB, first time only)");
  engine ??= load();
  let ffmpeg: FFmpeg;
  try {
    ffmpeg = await engine;
  } catch {
    engine = null;
    throw new Error("The media engine did not load. Check your connection and try again.");
  }

  const names = inputs.map((file, index) => {
    const extension = file instanceof File ? /\.(\w{1,5})$/.exec(file.name)?.[1] : undefined;
    return `in${index}${extension ? `.${extension}` : ""}`;
  });
  const target = `out.${name.split(".").pop()}`;
  const lines: string[] = [];
  const onLog = ({ message }: { message: string }) => {
    lines.push(message);
    if (lines.length > 60) lines.shift();
  };
  const show = withTimeLeft(report);
  const onProgress = ({ progress }: { progress: number }) => show("Converting", progress >= 0 && progress <= 1 ? progress : undefined);

  ffmpeg.on("log", onLog);
  ffmpeg.on("progress", onProgress);
  try {
    report("Opening");
    for (const [index, file] of inputs.entries()) await ffmpeg.writeFile(names[index], new Uint8Array(await file.arrayBuffer()));
    for (const [file, text] of Object.entries(extra)) await ffmpeg.writeFile(file, text);
    report("Converting", 0);
    const code = await ffmpeg.exec([...args(names), "-y", target]);
    const data = code === 0 ? ((await ffmpeg.readFile(target)) as Uint8Array<ArrayBuffer>) : null;
    if (!data?.length) throw explain(lines.join("\n"));
    return { name, blob: new Blob([data], { type }) };
  } catch (error) {
    // A crash can leave the engine unusable, so start afresh next time.
    if (!(error instanceof MediaError)) {
      ffmpeg.terminate();
      engine = null;
      throw new Error("The conversion stopped. The file may be too large for this device's memory.");
    }
    throw error;
  } finally {
    ffmpeg.off("log", onLog);
    ffmpeg.off("progress", onProgress);
    if (engine) await Promise.all([...names, ...Object.keys(extra), target].map((file) => ffmpeg.deleteFile(file).catch(() => {})));
  }
}

class MediaError extends Error {}

function explain(log: string): MediaError {
  if (/matches no streams|does not contain any stream/i.test(log)) return new MediaError("This file has no sound or picture to work with.");
  if (/Invalid data found|moov atom not found/i.test(log)) return new MediaError("This file could not be read. It may be damaged or in an unusual format.");
  return new MediaError("This file could not be converted. Try another format or a shorter clip.");
}

export const VIDEO_ACCEPT = "video/*,.mkv,.avi,.mov,.flv,.wmv,.m4v,.webm";
export const AUDIO_ACCEPT = "audio/*,.m4a,.aac,.flac,.ogg,.opus,.wma,.amr";

/** H.264 and AAC in MP4, which plays nearly everywhere. */
export const mp4 = (crf = 23) => ["-c:v", "libx264", "-preset", "veryfast", "-crf", String(crf), "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart"];

/** x264 needs even sizes. */
export const EVEN = "scale=trunc(iw/2)*2:trunc(ih/2)*2";

export const audioFormats = {
  mp3: { type: "audio/mpeg", args: ["-c:a", "libmp3lame"] },
  wav: { type: "audio/wav", args: ["-c:a", "pcm_s16le"] },
  m4a: { type: "audio/mp4", args: ["-c:a", "aac"] },
  ogg: { type: "audio/ogg", args: ["-c:a", "libvorbis"] },
  flac: { type: "audio/flac", args: ["-c:a", "flac"] },
};
export type AudioFormat = keyof typeof audioFormats;
export const audioChoices: Record<AudioFormat, string> = { mp3: "MP3", wav: "WAV", m4a: "M4A", ogg: "OGG", flac: "FLAC" };

/** ffmpeg's atempo takes 0.5 to 2, so larger changes are chained. */
export function tempo(speed: number): string {
  const steps: number[] = [];
  let left = speed;
  while (left > 2) {
    steps.push(2);
    left /= 2;
  }
  while (left < 0.5) {
    steps.push(0.5);
    left /= 0.5;
  }
  return [...steps, Number(left.toFixed(4))].map((step) => `atempo=${step}`).join(",");
}
