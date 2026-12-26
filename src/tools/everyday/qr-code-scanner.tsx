"use client";

import { useEffect, useRef, useState } from "react";
import { Actions, Button, CopyButton, ErrorNote, FileDrop, messageOf } from "@/components/kit";
import { drawScaled, heightOf, loadImage, widthOf } from "@/lib/image";

async function read(source: CanvasImageSource, width: number, height: number): Promise<string | null> {
  const { default: jsQR } = await import("jsqr");
  for (const limit of [1200, 600, 2400]) {
    const scale = Math.min(1, limit / Math.max(width, height));
    const { canvas, context } = drawScaled(source, width * scale, height * scale);
    // jsQR sees transparent pixels as black, so put white behind.
    context.globalCompositeOperation = "destination-over";
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(data, canvas.width, canvas.height);
    if (code?.data) return code.data;
  }
  return null;
}

export default function QrCodeScanner() {
  const video = useRef<HTMLVideoElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!stream) return;
    let live = true;
    const look = async () => {
      const node = video.current;
      if (node?.videoWidth) {
        const found = await read(node, node.videoWidth, node.videoHeight);
        if (found && live) {
          setText(found);
          setStream(null);
          return;
        }
      }
      if (live) setTimeout(look, 200);
    };
    void look();
    return () => {
      live = false;
      stream.getTracks().forEach((track) => track.stop());
    };
  }, [stream]);

  async function open([file]: File[]) {
    setError("");
    setText("");
    try {
      const image = await loadImage(file);
      const found = await read(image, widthOf(image), heightOf(image));
      if (!found) throw new Error("No QR code was found. Try a closer, sharper picture.");
      setText(found);
    } catch (problem) {
      setError(messageOf(problem));
    }
  }
  async function start() {
    setError("");
    setText("");
    try {
      setStream(await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 } } }));
    } catch {
      setError("The camera could not start. Allow it for this page, or choose a picture instead.");
    }
  }
  const link = /^https?:\/\//i.test(text);
  return (
    <div className="stack narrow">
      {stream ? (
        <video
          className="camera"
          muted
          autoPlay
          playsInline
          aria-label="Camera view"
          ref={(node) => {
            video.current = node;
            if (node && node.srcObject !== stream) node.srcObject = stream;
          }}
        />
      ) : (
        <FileDrop accept="image/*,.heic" label="Choose a picture of a QR code" onFiles={open} />
      )}
      <Button variant="primary" onClick={() => (stream ? setStream(null) : start())}>
        {stream ? "Stop camera" : "Scan with camera"}
      </Button>
      {error && <ErrorNote>{error}</ErrorNote>}
      {text && (
        <div className="stack" data-testid="outputs">
          <p className="diff">{text}</p>
          <Actions>
            <CopyButton text={text} variant="primary" />
            {link && (
              <a className="button plain" href={text} target="_blank" rel="noreferrer noopener">
                Open {new URL(text).hostname}
              </a>
            )}
          </Actions>
        </div>
      )}
    </div>
  );
}
