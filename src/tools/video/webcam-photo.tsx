"use client";

import { Camera, SwitchCamera } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Actions, Button, CheckField, ErrorNote, Outputs } from "@/components/kit";
import type { Output } from "@/lib/files";
import { makeCanvas, toBlob } from "@/lib/image";

export default function WebcamPhoto() {
  const video = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facing, setFacing] = useState<"user" | "environment">("user");
  const [mirror, setMirror] = useState(true);
  const [error, setError] = useState("");
  const [photos, setPhotos] = useState<Output[]>([]);
  useEffect(() => () => stream?.getTracks().forEach((track) => track.stop()), [stream]);

  async function start(next = facing) {
    setError("");
    stream?.getTracks().forEach((track) => track.stop());
    try {
      setStream(await navigator.mediaDevices.getUserMedia({ video: { facingMode: next, width: { ideal: 1920 }, height: { ideal: 1080 } } }));
      setFacing(next);
    } catch {
      setError("The camera could not start. Check that this page is allowed to use it.");
    }
  }
  async function snap() {
    if (!video.current?.videoWidth) return;
    const { videoWidth: w, videoHeight: h } = video.current;
    const { canvas, context } = makeCanvas(w, h);
    if (mirror) {
      context.translate(w, 0);
      context.scale(-1, 1);
    }
    context.drawImage(video.current, 0, 0);
    const blob = await toBlob(canvas, "image/jpeg", 0.95);
    setPhotos((list) => [...list, { name: `photo-${list.length + 1}.jpg`, blob }]);
  }
  return (
    <div className="stack narrow">
      {stream && (
        <video
          className="camera"
          autoPlay
          muted
          playsInline
          aria-label="Camera view"
          style={mirror ? { scale: "-1 1" } : undefined}
          ref={(node) => {
            video.current = node;
            if (node && node.srcObject !== stream) node.srcObject = stream;
          }}
        />
      )}
      {error && <ErrorNote>{error}</ErrorNote>}
      <CheckField label="Mirror the picture" value={mirror} onChange={setMirror} />
      <Actions>
        {stream ? (
          <>
            <Button variant="primary" onClick={snap}>
              <Camera aria-hidden />
              Take photo
            </Button>
            <Button onClick={() => start(facing === "user" ? "environment" : "user")}>
              <SwitchCamera aria-hidden />
              Other camera
            </Button>
          </>
        ) : (
          <Button variant="primary" className="wide" onClick={() => start()}>
            Turn on camera
          </Button>
        )}
      </Actions>
      <Outputs outputs={photos} zipName="photos.zip" />
    </div>
  );
}
