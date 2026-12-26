"use client";

import { useRef, useState, type PointerEvent } from "react";
import { PictureGate } from "@/components/factories/picture-gate";
import type { Picture } from "@/components/factories/image-tool";
import { Actions, Button, CopyButton, Results, Split } from "@/components/kit";
import { hexToRgb, rgbToHsl } from "@/lib/colour";
import { drawScaled } from "@/lib/image";
import { palette, toHex } from "@/lib/pixels";

function Picker({ picture, reset }: { picture: Picture; reset: () => void }) {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const [main] = useState(() => {
    const small = drawScaled(picture.image, 160, (160 * picture.height) / picture.width);
    return palette(small.context.getImageData(0, 0, small.canvas.width, small.canvas.height), 8);
  });
  const [hex, setHex] = useState(main[0]?.hex ?? "#000000");
  const { r, g, b } = hexToRgb(hex);
  const { h, s, l } = rgbToHsl(r, g, b);

  function sample(event: PointerEvent<HTMLCanvasElement>) {
    if (event.type === "pointermove" && !event.buttons) return;
    const node = event.currentTarget;
    const box = node.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * node.width;
    const y = ((event.clientY - box.top) / box.height) * node.height;
    const [red, green, blue] = node.getContext("2d", { willReadFrequently: true })!.getImageData(x, y, 1, 1).data;
    setHex(toHex(red, green, blue));
  }

  return (
    <Split>
      <div className="stage" style={{ cursor: "crosshair" }}>
        <canvas
          aria-label="Your picture. Click a point to read its colour."
          ref={(node) => {
            if (node && canvas.current !== node) {
              node.width = picture.width;
              node.height = picture.height;
              node.getContext("2d", { willReadFrequently: true })?.drawImage(picture.image, 0, 0);
            }
            canvas.current = node;
          }}
          onPointerDown={sample}
          onPointerMove={sample}
        />
      </div>
      <div className="stack">
        <p>Click the picture to read a colour, or choose one of its main colours below.</p>
        <div style={{ height: "5rem", borderRadius: "10px", background: hex }} />
        <Results
          rows={[
            ["HEX", hex],
            ["RGB", `rgb(${r} ${g} ${b})`],
            ["HSL", `hsl(${h} ${s}% ${l}%)`],
          ]}
        />
        <Actions>
          <CopyButton text={hex} label={`Copy ${hex}`} variant="primary" />
          <CopyButton text={main.map((colour) => colour.hex).join("\n")} label="Copy palette" />
        </Actions>
        <div className="swatches">
          {main.map((colour) => (
            <button key={colour.hex} type="button" onClick={() => setHex(colour.hex)} style={{ background: colour.hex }} aria-label={`Use ${colour.hex}`} />
          ))}
        </div>
        <Button variant="quiet" onClick={reset}>
          Use another picture
        </Button>
      </div>
    </Split>
  );
}

export default function PickColourFromImage() {
  return <PictureGate>{(picture, reset) => <Picker picture={picture} reset={reset} />}</PictureGate>;
}
