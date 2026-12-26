"use client";

import { useEffect, useRef, useState } from "react";
import { Button, NumberField, RangeField, SelectField } from "@/components/kit";

interface Tone {
  context: AudioContext;
  oscillator: OscillatorNode;
  gain: GainNode;
}

export default function ToneGenerator() {
  const tone = useRef<Tone | null>(null);
  const [playing, setPlaying] = useState(false);
  const [frequency, setFrequency] = useState(440);
  const [volume, setVolume] = useState(20);
  const [wave, setWave] = useState<Exclude<OscillatorType, "custom">>("sine");

  useEffect(() => {
    if (!playing) return;
    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    gain.gain.value = 0;
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    tone.current = { context, oscillator, gain };
    return () => {
      tone.current = null;
      void context.close();
    };
  }, [playing]);

  useEffect(() => {
    if (!tone.current) return;
    const { context, oscillator, gain } = tone.current;
    if (frequency > 0 && frequency <= 24000) oscillator.frequency.setTargetAtTime(frequency, context.currentTime, 0.01);
    gain.gain.setTargetAtTime((volume / 100) ** 2, context.currentTime, 0.02);
    oscillator.type = wave;
  }, [playing, frequency, volume, wave]);

  return (
    <div className="stack narrow">
      <NumberField label="Frequency" unit="Hz" value={frequency} onChange={setFrequency} min={1} max={24000} />
      <RangeField label="Slide" value={Math.round(Math.log2((frequency || 440) / 20) * 100) / 100} min={0} max={10} step={0.01} onChange={(value) => setFrequency(Math.round(20 * 2 ** value))} hint="20 Hz to 20,480 Hz" />
      <RangeField label="Volume" value={volume} onChange={setVolume} min={0} max={100} unit="%" />
      <SelectField label="Shape" value={wave} onChange={setWave} choices={{ sine: "Sine", square: "Square", triangle: "Triangle", sawtooth: "Saw" }} />
      <Button variant="primary" className="wide" onClick={() => setPlaying(!playing)}>
        {playing ? "Stop" : "Play tone"}
      </Button>
      <p className="muted">Start quietly, especially with headphones.</p>
    </div>
  );
}
