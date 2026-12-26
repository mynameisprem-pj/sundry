"use client";

import { useEffect, useRef, useState } from "react";
import { Button, RangeField, SelectField } from "@/components/kit";

const sounds = { white: "White noise", pink: "Soft rain", brown: "Deep rumble", waves: "Sea waves" };
type Sound = keyof typeof sounds;

function fill(samples: Float32Array, kind: Sound) {
  let [b0, b1, b2, last] = [0, 0, 0, 0];
  for (let i = 0; i < samples.length; i++) {
    const white = Math.random() * 2 - 1;
    if (kind === "white") samples[i] = white * 0.4;
    else if (kind === "pink") {
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      samples[i] = (b0 + b1 + b2 + white * 0.1848) * 0.12;
    } else {
      last = (last + 0.02 * white) / 1.02;
      samples[i] = last * 3;
    }
  }
  // Blend the end into the start so the loop has no click.
  const blend = 4000;
  for (let i = 0; i < blend; i++) {
    const at = samples.length - blend + i;
    samples[at] = samples[at] * (1 - i / blend) + samples[i] * (i / blend);
  }
}

export default function BackgroundNoise() {
  const output = useRef<GainNode | null>(null);
  const [kind, setKind] = useState<Sound>("pink");
  const [volume, setVolume] = useState(50);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const context = new AudioContext();
    const buffer = context.createBuffer(2, context.sampleRate * 12, context.sampleRate);
    fill(buffer.getChannelData(0), kind);
    fill(buffer.getChannelData(1), kind);
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = 4000 / context.sampleRate;
    const gain = context.createGain();
    gain.gain.value = 0;
    const swell = context.createGain();
    if (kind === "waves") {
      swell.gain.value = 0.55;
      const slow = context.createOscillator();
      const depth = context.createGain();
      slow.frequency.value = 0.09;
      depth.gain.value = 0.45;
      slow.connect(depth).connect(swell.gain);
      slow.start();
    }
    source.connect(swell).connect(gain).connect(context.destination);
    source.start();
    output.current = gain;
    return () => {
      output.current = null;
      void context.close();
    };
  }, [playing, kind]);
  useEffect(() => {
    const gain = output.current;
    gain?.gain.setTargetAtTime((volume / 100) ** 2, gain.context.currentTime, 0.1);
  }, [volume, playing, kind]);
  return (
    <div className="stack narrow">
      <SelectField label="Sound" value={kind} onChange={setKind} choices={sounds} />
      <RangeField label="Volume" value={volume} onChange={setVolume} min={0} max={100} unit="%" />
      <Button variant="primary" className="wide" onClick={() => setPlaying(!playing)}>
        {playing ? "Stop" : "Play"}
      </Button>
      <p className="muted">Keeps playing while this page is open.</p>
    </div>
  );
}
