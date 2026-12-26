"use client";

import { Camera } from "lucide-react";
import { useRef, useState } from "react";
import { Actions, Button, ErrorNote, FileDrop, Outputs, Split, useObjectUrl } from "@/components/kit";
import { renamed, type Output } from "@/lib/files";
import { drawScaled, toBlob } from "@/lib/image";
import { VIDEO_ACCEPT } from "@/lib/ffmpeg";

export default function VideoFrame() {
  const player = useRef<HTMLVideoElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [frames, setFrames] = useState<Output[]>([]);
  const [error, setError] = useState("");
  const url = useObjectUrl(file);
  if (!file) return <FileDrop accept={VIDEO_ACCEPT} label="Choose a video" onFiles={([chosen]) => setFile(chosen)} />;

  const step = (seconds: number) => {
    if (!player.current) return;
    player.current.pause();
    player.current.currentTime += seconds;
  };
  async function grab() {
    const video = player.current;
    if (!video?.videoWidth) return;
    const { canvas } = drawScaled(video, video.videoWidth, video.videoHeight);
    const blob = await toBlob(canvas);
    setFrames((list) => [...list, { name: renamed(file!.name, `${video.currentTime.toFixed(2)}s`, "png"), blob }]);
  }
  return (
    <Split>
      <div className="stack">
        {url && <video ref={player} className="preview" src={url} controls playsInline muted onError={() => setError("The browser cannot play this video. Convert it to MP4 first.")} />}
        {error && <ErrorNote>{error}</ErrorNote>}
        <Actions>
          <Button onClick={() => step(-1 / 30)}>Back a frame</Button>
          <Button onClick={() => step(1 / 30)}>Next frame</Button>
          <Button variant="primary" onClick={grab}>
            <Camera aria-hidden />
            Save this frame
          </Button>
        </Actions>
      </div>
      {frames.length ? <Outputs outputs={frames} zipName="frames.zip" /> : <p className="muted">Pause on the moment you want, then save it.</p>}
    </Split>
  );
}
