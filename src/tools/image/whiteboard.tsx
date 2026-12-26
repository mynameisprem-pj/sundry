"use client";

import { Download, Undo2 } from "lucide-react";
import { useRef, useState } from "react";
import { Actions, Button, DrawPad, OptionsForm, color, defaultsOf, flag, range, type Stroke } from "@/components/kit";
import { saveBlob } from "@/lib/files";
import { toBlob } from "@/lib/image";
import { useStored } from "@/lib/storage";

const options = { color: color("Colour", "#d63c34"), size: range("Thickness", 6, 1, 60), erase: flag("Eraser") };
const EMPTY: Stroke[] = [];

export default function Whiteboard() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [strokes, setStrokes] = useStored<Stroke[]>("whiteboard", EMPTY);
  const [pen, setPen] = useState(() => defaultsOf(options));
  return (
    <div className="stack">
      <OptionsForm options={options} values={pen} onChange={setPen} />
      <DrawPad width={1600} height={900} strokes={strokes} onChange={setStrokes} pen={pen} canvasRef={canvas} label="Whiteboard" />
      <Actions>
        <Button variant="primary" onClick={async () => canvas.current && saveBlob(await toBlob(canvas.current, "image/jpeg"), "whiteboard.jpg")}>
          <Download aria-hidden />
          Download
        </Button>
        <Button disabled={!strokes.length} onClick={() => setStrokes(strokes.slice(0, -1))}>
          <Undo2 aria-hidden />
          Undo
        </Button>
        <Button disabled={!strokes.length} onClick={() => setStrokes(EMPTY)}>
          Clear
        </Button>
      </Actions>
    </div>
  );
}
