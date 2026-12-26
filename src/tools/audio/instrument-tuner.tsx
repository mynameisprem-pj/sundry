"use client";

import { useEffect, useState } from "react";
import { Button, ErrorNote } from "@/components/kit";
import { detectPitch, noteFor } from "@/lib/pitch";

export default function InstrumentTuner() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [frequency, setFrequency] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!stream) return;
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    analyser.fftSize = 4096;
    context.createMediaStreamSource(stream).connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    const timer = setInterval(() => {
      analyser.getFloatTimeDomainData(samples);
      const found = detectPitch(samples, context.sampleRate);
      if (found) setFrequency(found);
    }, 90);
    return () => {
      clearInterval(timer);
      stream.getTracks().forEach((track) => track.stop());
      void context.close();
    };
  }, [stream]);

  async function start() {
    setError("");
    try {
      setStream(await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }));
    } catch {
      setError("The microphone could not start. Check that this page is allowed to use it.");
    }
  }
  const note = frequency ? noteFor(frequency) : null;
  const inTune = note && Math.abs(note.cents) <= 5;
  return (
    <div className="stack narrow">
      {stream && (
        <div className="center" aria-live="polite">
          <p className="big-number" style={inTune ? { color: "var(--good)" } : undefined}>
            {note ? `${note.name}${note.octave}` : "–"}
          </p>
          <meter min={-50} max={50} low={-5} high={5} optimum={0} value={note?.cents ?? -50} style={{ width: "100%", height: "1.5rem" }} aria-label="How far from the note" />
          <p>
            {!note ? "Play one string or note" : inTune ? "In tune" : note.cents < 0 ? `${-note.cents} cents flat, tune up` : `${note.cents} cents sharp, tune down`}
            {frequency && <span className="muted"> ({frequency.toFixed(1)} Hz)</span>}
          </p>
        </div>
      )}
      {error && <ErrorNote>{error}</ErrorNote>}
      <Button variant="primary" className="wide" onClick={() => (stream ? setStream(null) : start())}>
        {stream ? "Stop" : "Start tuning"}
      </Button>
      <p className="muted">Guitar strings, thickest first: E2, A2, D3, G3, B3, E4.</p>
    </div>
  );
}
