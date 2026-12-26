"use client";

import { Mic, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Actions, AreaField, Button, CopyButton, ErrorNote, SaveTextButton, SelectField } from "@/components/kit";

interface Recognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((event: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

const languages = {
  "en-IN": "English (India)",
  "en-US": "English (US)",
  "en-GB": "English (UK)",
  "hi-IN": "Hindi",
  "bn-IN": "Bengali",
  "ta-IN": "Tamil",
  "te-IN": "Telugu",
  "mr-IN": "Marathi",
  "gu-IN": "Gujarati",
  "ur-PK": "Urdu",
  "es-ES": "Spanish",
  "fr-FR": "French",
  "de-DE": "German",
  "pt-BR": "Portuguese",
  "ar-SA": "Arabic",
  "ja-JP": "Japanese",
  "zh-CN": "Chinese",
};

export default function SpeechToText() {
  const active = useRef<Recognition | null>(null);
  const [language, setLanguage] = useState<keyof typeof languages>("en-IN");
  const [text, setText] = useState("");
  const [partial, setPartial] = useState("");
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  useEffect(
    () => () => {
      const recognition = active.current;
      active.current = null;
      recognition?.stop();
    },
    [],
  );

  const scope = window as unknown as Record<string, (new () => Recognition) | undefined>;
  const Engine = scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
  if (!Engine) return <ErrorNote>This browser cannot turn speech into text. Try Chrome, Edge or Safari.</ErrorNote>;

  function start() {
    const recognition = new Engine!();
    recognition.lang = language;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = ({ resultIndex, results }) => {
      let waiting = "";
      for (let i = resultIndex; i < results.length; i++) {
        const words = results[i][0].transcript;
        if (results[i].isFinal) setText((current) => `${current}${current && !/\s$/.test(current) ? " " : ""}${words.trim()}`);
        else waiting += words;
      }
      setPartial(waiting);
    };
    recognition.onerror = ({ error: code }) => {
      if (code === "no-speech") return;
      active.current = null;
      setError(code === "not-allowed" ? "Allow the microphone for this page, then try again." : code === "network" ? "The browser's speech service could not be reached." : "Listening stopped. Try again.");
    };
    // Browsers stop after a pause. Carry on until the person presses stop.
    recognition.onend = () => {
      if (active.current === recognition) recognition.start();
      else setListening(false);
    };
    setError("");
    active.current = recognition;
    recognition.start();
    setListening(true);
  }
  function stop() {
    const recognition = active.current;
    active.current = null;
    recognition?.stop();
    setPartial("");
  }
  return (
    <div className="stack narrow">
      <SelectField label="I will speak" value={language} onChange={setLanguage} choices={languages} />
      <Button variant="primary" className="wide" onClick={listening ? stop : start}>
        {listening ? <Square aria-hidden /> : <Mic aria-hidden />}
        {listening ? "Stop listening" : "Start speaking"}
      </Button>
      {error && <ErrorNote>{error}</ErrorNote>}
      {listening && <p className="muted" aria-live="polite">{partial || "Listening…"}</p>}
      <AreaField label="What you said" value={text} onChange={setText} />
      <Actions>
        <CopyButton text={text} />
        <SaveTextButton text={text} name="speech.txt" />
      </Actions>
    </div>
  );
}
