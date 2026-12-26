"use client";

import { Play, Square } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Actions, AreaField, Button, ErrorNote, Note, RangeField, SelectField, useIncomingText } from "@/components/kit";

const NONE: SpeechSynthesisVoice[] = [];
let voices = NONE;
const subscribe = (notify: () => void) => {
  const update = () => {
    voices = speechSynthesis.getVoices();
    notify();
  };
  update();
  speechSynthesis.addEventListener?.("voiceschanged", update);
  return () => speechSynthesis.removeEventListener?.("voiceschanged", update);
};

/** Browsers cut off long passages, so speak a sentence or two at a time. */
const sentences = (text: string) => text.match(/[^.!?।\n]+[.!?।\n]*/g)?.flatMap((part) => part.match(/.{1,200}(\s|$)|\S+/gs) ?? []) ?? [];

export default function TextToSpeech() {
  const supported = "speechSynthesis" in window;
  const list = useSyncExternalStore(supported ? subscribe : () => () => {}, () => voices, () => NONE);
  const [text, setText] = useIncomingText();
  const [chosen, setChosen] = useState("");
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  if (!supported) return <ErrorNote>This browser cannot read text aloud.</ErrorNote>;

  const voice = list.find((item) => item.voiceURI === chosen) ?? list.find((item) => item.default) ?? list[0];
  function speak() {
    speechSynthesis.cancel();
    const parts = sentences(text);
    parts.forEach((part, index) => {
      const line = new SpeechSynthesisUtterance(part);
      if (voice) {
        line.voice = voice;
        line.lang = voice.lang;
      }
      line.rate = rate;
      line.pitch = pitch;
      if (index === parts.length - 1) line.onend = () => setSpeaking(false);
      line.onerror = ({ error }) => error !== "interrupted" && setSpeaking(false);
      speechSynthesis.speak(line);
    });
    setSpeaking(parts.length > 0);
  }
  return (
    <div className="stack narrow">
      <AreaField label="Text to read" value={text} onChange={setText} placeholder="Type or paste here" />
      {list.length > 0 && voice && (
        <SelectField label="Voice" value={voice.voiceURI} onChange={setChosen} choices={Object.fromEntries(list.map((item) => [item.voiceURI, `${item.name} (${item.lang})`]))} />
      )}
      <div className="options">
        <RangeField label="Speed" value={rate} onChange={setRate} min={0.5} max={2} step={0.1} unit="×" />
        <RangeField label="Pitch" value={pitch} onChange={setPitch} min={0.5} max={1.5} step={0.1} />
      </div>
      <Actions>
        {speaking ? (
          <Button
            variant="primary"
            onClick={() => {
              speechSynthesis.cancel();
              setSpeaking(false);
            }}
          >
            <Square aria-hidden />
            Stop
          </Button>
        ) : (
          <Button variant="primary" disabled={!text.trim()} onClick={speak}>
            <Play aria-hidden />
            Read aloud
          </Button>
        )}
      </Actions>
      <Note>The voices come from your browser and device, so the list differs between them.</Note>
    </div>
  );
}
