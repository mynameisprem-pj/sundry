"use client";

import { useEffect, useRef, useState } from "react";
import { Actions, AreaField, Button, CheckField, RangeField, useIncomingText } from "@/components/kit";

export default function Teleprompter() {
  const screen = useRef<HTMLDivElement>(null);
  const [text, setText] = useIncomingText("Welcome, and thank you for joining.\n\nPaste your own script here, press start, and read at a steady pace.");
  const [speed, setSpeed] = useState(40);
  const [size, setSize] = useState(44);
  const [mirror, setMirror] = useState(false);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();
    let position = screen.current?.scrollTop ?? 0;
    const step = (now: number) => {
      const node = screen.current;
      if (!node) return;
      position += ((now - last) / 1000) * speed;
      last = now;
      node.scrollTop = position;
      if (position >= node.scrollHeight - node.clientHeight) setRunning(false);
      else frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [running, speed]);

  return (
    <div className="stack">
      <div ref={screen} className="prompter" style={{ fontSize: size, scale: mirror ? "-1 1" : undefined }} tabIndex={0} aria-label="Script">
        {text}
      </div>
      <Actions>
        <Button variant="primary" onClick={() => setRunning(!running)}>
          {running ? "Pause" : "Start"}
        </Button>
        <Button
          onClick={() => {
            setRunning(false);
            if (screen.current) screen.current.scrollTop = 0;
          }}
        >
          Back to the top
        </Button>
        <Button onClick={() => void screen.current?.requestFullscreen?.().catch(() => {})}>Full screen</Button>
      </Actions>
      <div className="options">
        <RangeField label="Speed" value={speed} onChange={setSpeed} min={10} max={200} step={5} />
        <RangeField label="Text size" value={size} onChange={setSize} min={20} max={110} step={2} unit="px" />
        <CheckField label="Mirror for prompter glass" value={mirror} onChange={setMirror} />
      </div>
      <AreaField label="Your script" value={text} onChange={setText} spellCheck />
    </div>
  );
}
