"use client";

import { Circle, Pause, Play, Square } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Actions, Button, ErrorNote, Outputs, useNow } from "@/components/kit";
import type { Output } from "@/lib/files";
import { formatDuration } from "@/lib/format";

const VIDEO_TYPES = ["video/mp4;codecs=avc1,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm"];
const AUDIO_TYPES = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg"];

interface Props {
  kind: "video" | "audio";
  /** Ask for the camera, microphone or screen. */
  open: () => Promise<MediaStream>;
  name: string;
  startLabel: string;
  children?: ReactNode;
}

const explain = (error: unknown) => {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError") return "Permission was not given. Allow it in the browser's address bar, then try again.";
  if (name === "NotFoundError") return "No camera or microphone was found on this device.";
  if (name === "NotReadableError") return "Another app is using the camera or microphone.";
  return error instanceof Error && error.message ? error.message : "Recording could not start.";
};

/** Record, pause, stop, download. The caller decides what is being recorded. */
export function Recorder({ kind, open, name, startLabel, children }: Props) {
  const recorder = useRef<MediaRecorder | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [state, setState] = useState<"idle" | "recording" | "paused">("idle");
  const [clock, setClock] = useState({ banked: 0, since: 0 });
  const [outputs, setOutputs] = useState<Output[]>([]);
  const [error, setError] = useState("");
  const now = useNow(100, state === "recording");
  const elapsed = clock.banked + (state === "recording" ? Math.max(0, now - clock.since) : 0);

  useEffect(() => () => stream?.getTracks().forEach((track) => track.stop()), [stream]);

  async function start() {
    setError("");
    setOutputs([]);
    try {
      const media = await open();
      const type = (kind === "video" ? VIDEO_TYPES : AUDIO_TYPES).find((item) => MediaRecorder.isTypeSupported(item));
      const next = new MediaRecorder(media, type ? { mimeType: type } : undefined);
      const chunks: Blob[] = [];
      next.ondataavailable = ({ data }) => data.size && chunks.push(data);
      next.onstop = () => {
        const mime = (next.mimeType || type || `${kind}/webm`).split(";")[0];
        const extension = mime.endsWith("mp4") ? (kind === "audio" ? "m4a" : "mp4") : mime.split("/")[1];
        setOutputs([{ name: `${name}.${extension}`, blob: new Blob(chunks, { type: mime }) }]);
        media.getTracks().forEach((track) => track.stop());
        setStream(null);
        setState("idle");
      };
      // The browser's own "Stop sharing" button ends the recording too.
      media.getVideoTracks()[0]?.addEventListener("ended", () => next.state !== "inactive" && next.stop());
      next.start(1000);
      recorder.current = next;
      setClock({ banked: 0, since: Date.now() });
      setStream(media);
      setState("recording");
    } catch (problem) {
      setError(explain(problem));
    }
  }

  function toggle() {
    if (state === "recording") {
      recorder.current?.pause();
      setClock({ banked: clock.banked + Date.now() - clock.since, since: 0 });
      setState("paused");
    } else {
      recorder.current?.resume();
      setClock({ ...clock, since: Date.now() });
      setState("recording");
    }
  }

  return (
    <div className="stack narrow">
      {state === "idle" && children}
      {stream && kind === "video" && (
        <video
          className="camera"
          muted
          autoPlay
          playsInline
          aria-label="Live preview"
          ref={(node) => {
            if (node && node.srcObject !== stream) node.srcObject = stream;
          }}
        />
      )}
      {state !== "idle" && (
        <p className="big-number" role="timer" style={kind === "video" ? { fontSize: "2.5rem" } : undefined}>
          {formatDuration(elapsed)}
        </p>
      )}
      {error && <ErrorNote>{error}</ErrorNote>}
      <Actions>
        {state === "idle" ? (
          <Button variant="primary" className="wide" onClick={start}>
            <Circle aria-hidden fill="#d63c34" stroke="none" />
            {outputs.length ? "Record again" : startLabel}
          </Button>
        ) : (
          <>
            <Button variant="primary" onClick={() => recorder.current?.stop()}>
              <Square aria-hidden />
              Stop
            </Button>
            <Button onClick={toggle}>
              {state === "paused" ? <Play aria-hidden /> : <Pause aria-hidden />}
              {state === "paused" ? "Resume" : "Pause"}
            </Button>
          </>
        )}
      </Actions>
      <Outputs outputs={outputs} />
    </div>
  );
}
