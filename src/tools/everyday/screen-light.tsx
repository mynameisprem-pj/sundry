"use client";

import { useRef, useState } from "react";
import { Actions, Button, SelectField } from "@/components/kit";

const colours = { "#ffffff": "White", "#ffd9a0": "Warm", "#ff0000": "Red", "#00ff00": "Green", "#0000ff": "Blue", "#000000": "Black" };

export default function ScreenLight() {
  const panel = useRef<HTMLDivElement>(null);
  const [colour, setColour] = useState<keyof typeof colours>("#ffffff");
  const list = Object.keys(colours) as (keyof typeof colours)[];
  const next = () => setColour(list[(list.indexOf(colour) + 1) % list.length]);
  return (
    <div className="stack narrow">
      <SelectField label="Colour" value={colour} onChange={setColour} choices={colours} />
      <div ref={panel} onClick={next} style={{ height: "18rem", border: "1px solid var(--line-strong)", background: colour }} />
      <Actions>
        <Button
          variant="primary"
          onClick={() => {
            void panel.current?.requestFullscreen?.().catch(() => {});
            void navigator.wakeLock?.request("screen").catch(() => {});
          }}
        >
          Fill the screen
        </Button>
        <Button onClick={next}>Next colour</Button>
      </Actions>
      <p className="muted">Use white as a light for video calls. Click through the colours in full screen to find stuck or dead pixels. Press Esc to leave.</p>
    </div>
  );
}
