"use client";

import { useRef, useState } from "react";
import { Actions, Button, ErrorNote, FileDrop, messageOf, NumberField, Outputs, Progress, RangeField, SelectField, Split, useObjectUrl } from "@/components/kit";
import { audioChoices, audioFormats, AUDIO_ACCEPT, mp4, runFfmpeg, VIDEO_ACCEPT, type AudioFormat } from "@/lib/ffmpeg";
import { renamed, type Output } from "@/lib/files";
import { formatDuration } from "@/lib/format";
import { even, renderVideo, steadyBitrate } from "@/lib/video";

const tenth = (seconds: number) => Math.round(seconds * 10) / 10;

/** Play a clip, mark a start and an end, save the part between. */
export function createTrimTool(kind: "video" | "audio") {
  return function TrimTool() {
    const player = useRef<HTMLVideoElement & HTMLAudioElement>(null);
    const [file, setFile] = useState<File | null>(null);
    const [ready, setReady] = useState(false);
    const [length, setLength] = useState(0);
    const [start, setStart] = useState(0);
    const [end, setEnd] = useState(0);
    const [mode, setMode] = useState<"exact" | "fast">("exact");
    const [format, setFormat] = useState<AudioFormat>("mp3");
    const [progress, setProgress] = useState<{ label: string; value?: number } | null>(null);
    const [error, setError] = useState("");
    const [outputs, setOutputs] = useState<Output[]>([]);
    const url = useObjectUrl(file);

    function mark(which: "start" | "end", value: number) {
      setOutputs([]);
      if (which === "start") setStart(value);
      else setEnd(value);
      if (player.current && Number.isFinite(value)) player.current.currentTime = value;
    }

    async function cut() {
      if (!file) return;
      setError("");
      const stop = length ? Math.min(end, length) : end;
      if (!(start >= 0 && stop > start)) {
        setError("The end must come after the start, and both must be inside the file.");
        return;
      }
      const range = ["-ss", String(start), "-t", String(tenth(stop - start))];
      const report = (label: string, value?: number) => setProgress({ label, value });
      const same = file.name.split(".").pop()?.toLowerCase() ?? "mp4";
      try {
        const output =
          kind === "audio"
            ? await runFfmpeg({
                inputs: [file],
                args: ([name]) => [...range, "-i", name, "-vn", ...audioFormats[format].args],
                name: renamed(file.name, "cut", format),
                type: audioFormats[format].type,
                report,
              })
            : mode === "fast"
              ? await runFfmpeg({
                  inputs: [file],
                  args: ([name]) => [...range, "-i", name, "-c", "copy", "-avoid_negative_ts", "make_zero"],
                  name: renamed(file.name, "cut", same),
                  type: file.type || "video/mp4",
                  report,
                })
              : await renderVideo({
                  file,
                  name: renamed(file.name, "cut", "mp4"),
                  trim: { start, end: stop },
                  picture: (info) => ({ width: even(info.width), height: even(info.height), fit: "fill", bitrate: steadyBitrate(info) }),
                  slow: (input) => [...range, "-i", input, ...mp4(21)],
                  report,
                });
        setOutputs([output]);
      } catch (problem) {
        setError(messageOf(problem));
      } finally {
        setProgress(null);
      }
    }

    if (!file) return <FileDrop accept={kind === "video" ? VIDEO_ACCEPT : AUDIO_ACCEPT} label={`Choose ${kind === "video" ? "a video" : "a sound file"}`} onFiles={([chosen]) => setFile(chosen)} />;

    const media = {
      src: url,
      controls: true,
      onLoadedMetadata: () => {
        const found = player.current?.duration ?? 0;
        const seconds = Number.isFinite(found) ? tenth(found) : 0;
        setLength(seconds);
        setEnd(seconds);
        setReady(true);
      },
      onError: () => {
        setError("The browser cannot play this file, but you can still type a start and end.");
        setReady(true);
      },
    };
    return (
      <Split>
        <div className="stack">
          {url && (kind === "video" ? <video ref={player} className="preview" playsInline {...media} /> : <audio ref={player} style={{ width: "100%" }} {...media} />)}
          <Button
            variant="quiet"
            onClick={() => {
              setFile(null);
              setOutputs([]);
              setStart(0);
              setEnd(0);
              setLength(0);
              setReady(false);
              setError("");
            }}
          >
            Use another file
          </Button>
        </div>
        {ready ? (
          <div className="stack">
            {length > 0 && (
              <>
                <RangeField label="Start" value={start} min={0} max={length} step={0.1} unit=" s" onChange={(value) => mark("start", Math.min(value, end))} />
                <RangeField label="End" value={end} min={0} max={length} step={0.1} unit=" s" onChange={(value) => mark("end", Math.max(value, start))} />
              </>
            )}
            <div className="options">
              <NumberField label="Start" unit="sec" value={start} min={0} step={0.1} onChange={(value) => mark("start", value)} />
              <NumberField label="End" unit="sec" value={end} min={0} step={0.1} onChange={(value) => mark("end", value)} />
            </div>
            <Actions>
              <Button onClick={() => mark("start", tenth(player.current?.currentTime ?? 0))}>Start here</Button>
              <Button onClick={() => mark("end", tenth(player.current?.currentTime ?? 0))}>End here</Button>
            </Actions>
            {kind === "video" ? (
              <SelectField label="Cut" value={mode} onChange={setMode} choices={{ exact: "Exact", fast: "Instant" }} hint="Instant keeps full quality but may start a moment early." />
            ) : (
              <SelectField label="Save as" value={format} onChange={setFormat} choices={audioChoices} />
            )}
            {error && <ErrorNote>{error}</ErrorNote>}
            {progress ? (
              <Progress {...progress} />
            ) : (
              !outputs.length && (
                <Button variant="primary" className="wide" onClick={cut}>
                  Save {formatDuration(Math.max(0, (length ? Math.min(end, length) : end) - start) * 1000)} clip
                </Button>
              )
            )}
            <Outputs outputs={outputs} />
          </div>
        ) : (
          <Progress label="Opening" />
        )}
      </Split>
    );
  };
}
