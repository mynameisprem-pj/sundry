"use client";

import { useEffect, useRef, useState } from "react";
import { Actions, Button, RangeField, SelectField } from "@/components/kit";

export default function Metronome() {
  const [bpm, setBpm] = useState(100);
  const [beats, setBeats] = useState("4");
  const [running, setRunning] = useState(false);
  const [beat, setBeat] = useState(-1);
  const [taps, setTaps] = useState<number[]>([]);
  const settings = useRef({ bpm, beats: 4 });
  useEffect(() => {
    settings.current = { bpm, beats: Number(beats) };
  }, [bpm, beats]);

  useEffect(() => {
    if (!running) return;
    const context = new AudioContext();
    let next = context.currentTime + 0.05;
    let count = 0;
    // Schedule clicks slightly ahead on the audio clock, so the beat stays steady.
    const timer = setInterval(() => {
      while (next < context.currentTime + 0.12) {
        const position = count % settings.current.beats;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.frequency.value = position === 0 ? 1500 : 950;
        gain.gain.setValueAtTime(0.5, next);
        gain.gain.exponentialRampToValueAtTime(0.001, next + 0.05);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(next);
        oscillator.stop(next + 0.06);
        setTimeout(() => setBeat(position), (next - context.currentTime) * 1000);
        next += 60 / settings.current.bpm;
        count++;
      }
    }, 25);
    return () => {
      clearInterval(timer);
      void context.close();
      setBeat(-1);
    };
  }, [running]);

  function tap() {
    const now = performance.now();
    const recent = [...taps.filter((time) => now - time < 2500), now].slice(-6);
    setTaps(recent);
    if (recent.length > 1) setBpm(Math.min(240, Math.max(30, Math.round(60000 / ((now - recent[0]) / (recent.length - 1))))));
  }
  return (
    <div className="stack narrow">
      <p className="big-number">{bpm}</p>
      <div className="beats" aria-hidden>
        {Array.from({ length: Number(beats) }, (_, i) => (
          <i key={i} className={i === beat ? "on" : ""} />
        ))}
      </div>
      <RangeField label="Beats per minute" value={bpm} onChange={setBpm} min={30} max={240} />
      <SelectField label="Beats in a bar" value={beats} onChange={setBeats} choices={{ "2": "2", "3": "3", "4": "4", "6": "6" }} />
      <Actions>
        <Button variant="primary" onClick={() => setRunning(!running)}>
          {running ? "Stop" : "Start"}
        </Button>
        <Button onClick={tap}>Tap the tempo</Button>
      </Actions>
    </div>
  );
}
