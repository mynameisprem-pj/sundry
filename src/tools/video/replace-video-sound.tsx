"use client";

import { useState } from "react";
import { Button, CheckField, ErrorNote, FileDrop, messageOf, Outputs, Progress } from "@/components/kit";
import { AUDIO_ACCEPT, runFfmpeg, VIDEO_ACCEPT } from "@/lib/ffmpeg";
import { renamed, type Output } from "@/lib/files";

export default function ReplaceVideoSound() {
  const [video, setVideo] = useState<File | null>(null);
  const [sound, setSound] = useState<File | null>(null);
  const [mix, setMix] = useState(false);
  const [progress, setProgress] = useState<{ label: string; value?: number } | null>(null);
  const [error, setError] = useState("");
  const [outputs, setOutputs] = useState<Output[]>([]);

  async function run() {
    if (!video || !sound) return;
    setError("");
    setOutputs([]);
    try {
      const output = await runFfmpeg({
        inputs: [video, sound],
        args: ([a, b]) => [
          ...["-i", a, "-stream_loop", "-1", "-i", b],
          ...(mix ? ["-filter_complex", "[0:a][1:a]amix=inputs=2:duration=first:normalize=0[s]", "-map", "0:v:0", "-map", "[s]"] : ["-map", "0:v:0", "-map", "1:a:0"]),
          ...["-c:v", "copy", "-c:a", "aac", "-shortest"],
        ],
        name: renamed(video.name, "new-sound", "mp4"),
        type: "video/mp4",
        report: (label, value) => setProgress({ label, value }),
      });
      setOutputs([output]);
    } catch (problem) {
      setError(messageOf(problem));
    } finally {
      setProgress(null);
    }
  }
  return (
    <div className="stack narrow">
      <FileDrop accept={VIDEO_ACCEPT} compact={!!video} label={video?.name ?? "Choose a video"} onFiles={([file]) => setVideo(file)} />
      {video && <FileDrop accept={AUDIO_ACCEPT} compact={!!sound} label={sound?.name ?? "Choose the new sound"} onFiles={([file]) => setSound(file)} />}
      <CheckField label="Keep the original sound too" value={mix} onChange={setMix} />
      {error && <ErrorNote>{error}</ErrorNote>}
      {progress ? (
        <Progress {...progress} />
      ) : (
        <Button variant="primary" className="wide" disabled={!video || !sound} onClick={run}>
          Add the sound
        </Button>
      )}
      <Outputs outputs={outputs} />
    </div>
  );
}
