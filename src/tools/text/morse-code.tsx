"use client";

import { Volume2 } from "lucide-react";
import { useState } from "react";
import { Actions, AreaField, Button, CopyButton, Split, useIncomingText } from "@/components/kit";
import { fromMorse, looksLikeMorse, toMorse } from "@/lib/morse";

export default function MorseCode() {
  const [text, setText] = useIncomingText("SOS");
  const [playing, setPlaying] = useState(false);
  const isMorse = looksLikeMorse(text);
  const result = isMorse ? fromMorse(text) : toMorse(text);

  function play() {
    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = 620;
    gain.gain.value = 0;
    oscillator.connect(gain).connect(context.destination);
    const unit = 0.08;
    let at = context.currentTime + 0.05;
    for (const mark of (isMorse ? text : result).slice(0, 600)) {
      if (mark === "." || mark === "-") {
        const length = mark === "." ? unit : unit * 3;
        gain.gain.setValueAtTime(0.3, at);
        gain.gain.setValueAtTime(0, at + length);
        at += length + unit;
      } else at += unit * 2;
    }
    oscillator.start();
    oscillator.stop(at);
    oscillator.onended = () => {
      setPlaying(false);
      void context.close();
    };
    setPlaying(true);
  }
  return (
    <Split>
      <AreaField label="Text or Morse" value={text} onChange={setText} hint="Write dots and dashes to go the other way. Use / between words." />
      <div className="stack">
        <AreaField label={isMorse ? "Text" : "Morse"} value={result} mono />
        <Actions>
          <CopyButton text={result} variant="primary" />
          <Button disabled={playing || !result} onClick={play}>
            <Volume2 aria-hidden />
            {playing ? "Playing" : "Listen"}
          </Button>
        </Actions>
      </div>
    </Split>
  );
}
