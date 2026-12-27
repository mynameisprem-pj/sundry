import type { ConversionVideoOptions, InputVideoTrack, VideoSample } from "mediabunny";
import { runFfmpeg } from "./ffmpeg";
import type { Output } from "./files";
import { withTimeLeft, type Report } from "./progress";

/**
 * Two ways to change a video. The fast one uses the video hardware in the
 * device through WebCodecs, and copies any part that need not change. When the
 * browser or the file does not allow that, FFmpeg does the same job slowly.
 */

export interface VideoInfo {
  codec: string | null;
  /** As shown on screen, after any rotation. */
  width: number;
  height: number;
  frameRate: number;
  /** Of the whole file, in bits per second. */
  bitrate: number;
}

export type VideoQuality = "high" | "medium" | "low";
export type VideoFormat = "mp4" | "mov" | "mkv" | "webm";

/** A message for the person. Trying the slow way would not help. */
export class VideoError extends Error {}

const BASE = { high: 3_500_000, medium: 1_700_000, low: 850_000 };

/** A good bitrate for this size. Bigger pictures need more, but less for each pixel. */
export const bitrateFor = ({ width, height, frameRate }: Pick<VideoInfo, "width" | "height" | "frameRate">, quality: VideoQuality) =>
  Math.round(BASE[quality] * ((width * height) / (1280 * 720)) ** 0.75 * Math.sqrt(Math.min(60, Math.max(10, frameRate)) / 30));

const SHARE = { high: 0.8, medium: 0.55, low: 0.35 };

/** The bitrate to shrink a video to, or null when it is already that small. */
export function smallerBitrate(info: VideoInfo, quality: VideoQuality, size: { width: number; height: number } = info): number | null {
  const wanted = bitrateFor({ ...size, frameRate: info.frameRate }, quality);
  const least = bitrateFor({ ...size, frameRate: info.frameRate }, "low") / 3;
  const target = Math.round(Math.min(wanted, Math.max(info.bitrate * SHARE[quality], least)));
  return target < info.bitrate * 0.9 ? target : null;
}

export const even = (value: number) => Math.max(2, Math.round(value / 2) * 2);

interface VideoJob {
  file: File;
  name: string;
  format?: VideoFormat;
  /** What to do with the picture. Return no bitrate to allow an untouched copy. */
  picture: (info: VideoInfo) => { bitrate?: number } & Pick<ConversionVideoOptions, "width" | "height" | "fit" | "rotate" | "flip" | "frameRate" | "process" | "processedWidth" | "processedHeight" | "forceTranscode">;
  /** Keep the sound, leave it out, or pass it through an FFmpeg filter. */
  sound?: "keep" | "none" | { filter: string };
  trim?: { start: number; end: number };
  speed?: number;
  /** FFmpeg arguments that do the whole job when the fast way is not possible. */
  slow: (input: string) => string[];
  report: Report;
}

const formats = {
  mp4: { type: "video/mp4", video: "avc", audio: "aac", mux: ["-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart"] },
  mov: { type: "video/quicktime", video: "avc", audio: "aac", mux: ["-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart"] },
  mkv: { type: "video/x-matroska", video: "avc", audio: "aac", mux: ["-c:a", "aac", "-b:a", "128k"] },
  webm: { type: "video/webm", video: "vp9", audio: "opus", mux: ["-c:a", "libvorbis"] },
} as const;

export async function renderVideo(job: VideoJob): Promise<Output> {
  const { file, name, format = "mp4", slow, report } = job;
  const fast = await tryHardware(job);
  if (fast) return fast;
  return runFfmpeg({ inputs: [file], args: ([input]) => slow(input), name, type: formats[format].type, report });
}

/** Returns null when this browser or file needs the slow way. */
export async function tryHardware(job: Omit<VideoJob, "slow">): Promise<Output | null> {
  if (typeof VideoEncoder === "undefined" || typeof VideoDecoder === "undefined") return null;
  const { file, name, format = "mp4", sound = "keep", trim, speed = 1, report } = job;
  const kind = formats[format];
  try {
    report("Opening");
    const { input, track, info } = await open(file);
    if (!track) return null;
    try {
      const hasSound = sound !== "none" && !!(await input.getPrimaryAudioTrack());
      const picture = job.picture(info);
      const attempt = (keepSound: boolean) => convert({ input, track, format, picture, keepSound, trim, speed, report });

      // The browser may be able to do the picture but not the sound. Then FFmpeg does the sound alone, which is quick.
      let blob = hasSound && sound === "keep" ? await attempt(true) : null;
      if (blob) return { name, blob };
      blob = await attempt(false);
      if (!blob) return null;
      if (!hasSound) return { name, blob };
      const cut = trim ? ["-ss", String(trim.start), "-t", String(trim.end - trim.start)] : [];
      return await runFfmpeg({
        inputs: [new File([blob], `picture.${format}`), file],
        args: ([made, original]) => ["-i", made, ...cut, "-i", original, "-map", "0:v:0", "-map", "1:a:0", ...(typeof sound === "object" ? ["-af", sound.filter] : []), "-c:v", "copy", ...kind.mux],
        name,
        type: kind.type,
        report: (_, value) => report("Adding the sound", value),
      });
    } finally {
      input.dispose();
    }
  } catch (error) {
    if (error instanceof VideoError) throw error;
    console.info("Using FFmpeg instead of the video hardware.", error);
    return null;
  }
}

async function open(file: File) {
  const { ALL_FORMATS, BlobSource, Input } = await import("mediabunny");
  const input = new Input({ formats: ALL_FORMATS, source: new BlobSource(file) });
  try {
    const track = await input.getPrimaryVideoTrack();
    const duration = await input.computeDuration();
    const info: VideoInfo = track
      ? {
          codec: await track.getCodec(),
          width: await track.getDisplayWidth(),
          height: await track.getDisplayHeight(),
          frameRate: (await track.computePacketStats(120)).averagePacketRate,
          bitrate: (file.size * 8) / duration,
        }
      : { codec: null, width: 0, height: 0, frameRate: 0, bitrate: 0 };
    return { input, track, info };
  } catch (error) {
    input.dispose();
    throw error;
  }
}

interface Step {
  input: Awaited<ReturnType<typeof open>>["input"];
  track: InputVideoTrack;
  format: VideoFormat;
  picture: ReturnType<VideoJob["picture"]>;
  keepSound: boolean;
  trim?: { start: number; end: number };
  speed: number;
  report: Report;
}

const PATIENCE = 25;

async function convert({ input, track, format, picture: { bitrate, ...picture }, keepSound, trim, speed, report }: Step): Promise<Blob | null> {
  const { ALL_FORMATS, BlobSource, BufferTarget, Conversion, Input, MkvOutputFormat, MovOutputFormat, Mp4OutputFormat, Output, Quality, WebMOutputFormat } = await import("mediabunny");
  const kind = formats[format];
  const container = {
    mp4: () => new Mp4OutputFormat({ fastStart: "in-memory" }),
    mov: () => new MovOutputFormat({ fastStart: "in-memory" }),
    mkv: () => new MkvOutputFormat(),
    webm: () => new WebMOutputFormat(),
  }[format]();
  const target = new BufferTarget();
  const conversion = await Conversion.init({
    input,
    output: new Output({ format: container, target }),
    tracks: "primary",
    trim,
    video: { ...picture, allowTransformationMetadata: !picture.rotate && !picture.flip, codec: kind.video, ...(bitrate && { quality: new Quality({ bitrate }) }) },
    audio: keepSound ? { codec: kind.audio } : { discard: true },
    showWarnings: false,
  });
  const kept = conversion.utilizedTracks;
  if (!conversion.isValid || !kept.includes(track) || (keepSound && !kept.some((item) => item.isAudioTrack()))) {
    await conversion.cancel();
    return null;
  }

  // Some drivers stop without an error. Counting ticks, not time, keeps a sleeping laptop from looking stuck.
  let quiet = 0;
  const watchdog = setInterval(() => {
    if (++quiet > PATIENCE) void conversion.cancel();
  }, 1000);
  const show = withTimeLeft(report);
  conversion.onProgress = (value) => {
    quiet = 0;
    show("Working", Math.min(1, value));
  };
  try {
    await conversion.execute();
  } finally {
    clearInterval(watchdog);
  }
  if (!target.buffer?.byteLength) return null;
  const blob = new Blob([target.buffer], { type: kind.type });

  // Never hand over a file that lost part of the video.
  const from = trim?.start ?? Math.max(0, await input.getFirstTimestamp(kept));
  const to = await input.computeDuration(kept);
  const seconds = (Math.min(trim?.end ?? to, to) - from) / speed;
  const check = new Input({ formats: ALL_FORMATS, source: new BlobSource(blob) });
  try {
    const made = await check.computeDuration();
    if (Math.abs(made - seconds) > Math.max(1, seconds * 0.02)) throw new Error(`Expected ${seconds} seconds but got ${made}`);
  } finally {
    check.dispose();
  }
  return blob;
}

/** For tools that change the picture but should not make the file much bigger. */
export const steadyBitrate = (info: VideoInfo, size: { width: number; height: number } = info) => {
  const good = bitrateFor({ ...size, frameRate: info.frameRate }, "high");
  return Math.round(Math.min(good, Math.max(info.bitrate * 1.5, good / 4)));
};

/** Plays frames faster or slower, and drops those that come too close together to see. */
export function retime(speed: number) {
  let last = -Infinity;
  return (sample: VideoSample) => {
    const time = sample.timestamp / speed;
    if (time - last < 1 / 62) return null;
    last = time;
    sample.setTimestamp(time);
    sample.setDuration(sample.duration / speed);
    return sample;
  };
}

/** Fits the whole picture in a new shape, over a blurred copy of itself. */
export function blurredEdges(width: number, height: number) {
  const canvas = (w: number, h: number) => {
    const context = new OffscreenCanvas(w, h).getContext("2d", { alpha: false })!;
    context.imageSmoothingQuality = "high";
    return context;
  };
  const tiny = canvas(Math.round(width / 40), Math.round(height / 40));
  const small = canvas(Math.round(width / 8), Math.round(height / 8));
  const full = canvas(width, height);
  return (sample: VideoSample) => {
    // Shrinking and enlarging in two steps blurs for free, in every browser.
    sample.drawWithFit(tiny, { fit: "cover" });
    small.drawImage(tiny.canvas, 0, 0, small.canvas.width, small.canvas.height);
    full.drawImage(small.canvas, 0, 0, width, height);
    const scale = Math.min(width / sample.displayWidth, height / sample.displayHeight);
    const [w, h] = [sample.displayWidth * scale, sample.displayHeight * scale];
    sample.draw(full, (width - w) / 2, (height - h) / 2, w, h);
    return full.canvas;
  };
}
