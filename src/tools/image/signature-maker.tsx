"use client";

import { Download, Undo2 } from "lucide-react";
import { useRef, useState } from "react";
import { Actions, Button, DrawPad, RangeField, SelectField, type Stroke } from "@/components/kit";
import { saveBlob } from "@/lib/files";
import { toBlob } from "@/lib/image";
import { trimCanvas } from "@/lib/trim";

const inks = { "#111111": "Black", "#123a9c": "Blue", "#a11212": "Red" };

export default function SignatureMaker() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [ink, setInk] = useState<keyof typeof inks>("#111111");
  const [size, setSize] = useState(5);
  const save = async (type: "image/png" | "image/jpeg") => {
    if (canvas.current) saveBlob(await toBlob(trimCanvas(canvas.current, 16), type), type === "image/png" ? "signature.png" : "signature.jpg");
  };
  return (
    <div className="stack narrow">
      <p>Sign in the box with your mouse, finger or pen.</p>
      <DrawPad width={1200} height={480} strokes={strokes} onChange={setStrokes} pen={{ color: ink, size }} canvasRef={canvas} label="Signature box" />
      <div className="options">
        <SelectField label="Ink" value={ink} onChange={setInk} choices={inks} />
        <RangeField label="Thickness" value={size} onChange={setSize} min={2} max={16} />
      </div>
      <Actions>
        <Button variant="primary" disabled={!strokes.length} onClick={() => save("image/png")}>
          <Download aria-hidden />
          Transparent PNG
        </Button>
        <Button disabled={!strokes.length} onClick={() => save("image/jpeg")}>
          White JPG
        </Button>
        <Button disabled={!strokes.length} onClick={() => setStrokes(strokes.slice(0, -1))}>
          <Undo2 aria-hidden />
          Undo
        </Button>
        <Button disabled={!strokes.length} onClick={() => setStrokes([])}>
          Clear
        </Button>
      </Actions>
    </div>
  );
}
