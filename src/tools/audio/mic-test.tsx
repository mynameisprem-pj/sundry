"use client";

import { useEffect, useRef, useState } from "react";
import { Button, ErrorNote, Results } from "@/components/kit";

export default function MicTest() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [level, setLevel] = useState(0);
  const [peak, setPeak] = useState(0);
  const [error, setError] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!stream) return;
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    context.createMediaStreamSource(stream).connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    let frame = 0;
    const draw = () => {
      analyser.getFloatTimeDomainData(samples);
      const loudness = Math.min(100, Math.round(Math.sqrt(samples.reduce((sum, v) => sum + v * v, 0) / samples.length) * 300));
      setLevel(loudness);
      setPeak((top) => Math.max(top, loudness));
      const pen = canvas.current?.getContext("2d");
      if (pen) {
        const { width, height } = pen.canvas;
        pen.clearRect(0, 0, width, height);
        pen.lineWidth = 3;
        pen.strokeStyle = "#d63c34";
        pen.beginPath();
        samples.forEach((value, i) => pen.lineTo((i / samples.length) * width, height / 2 + value * height));
        pen.stroke();
      }
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(frame);
      stream.getTracks().forEach((track) => track.stop());
      void context.close();
    };
  }, [stream]);

  async function start() {
    setError("");
    setPeak(0);
    try {
      setStream(await navigator.mediaDevices.getUserMedia({ audio: true }));
    } catch {
      setError("The microphone could not start. Check that it is plugged in and that this page is allowed to use it.");
    }
  }
  return (
    <div className="stack narrow">
      <Button variant="primary" className="wide" onClick={() => (stream ? setStream(null) : start())}>
        {stream ? "Stop" : "Test my microphone"}
      </Button>
      {error && <ErrorNote>{error}</ErrorNote>}
      {stream && (
        <>
          <canvas ref={canvas} width={900} height={200} className="fit" aria-label="Sound wave from your microphone" />
          <progress max={100} value={level} aria-label="Loudness" />
          <Results
            rows={[
              [peak > 4 ? "Your microphone works" : "Say something", peak > 4 ? "Sound heard" : "Waiting…", "main"],
              ["Device", stream.getAudioTracks()[0]?.label || "Default microphone"],
            ]}
          />
        </>
      )}
    </div>
  );
}
