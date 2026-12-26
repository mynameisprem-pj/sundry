"use client";

import { useState } from "react";
import { PictureGate } from "@/components/factories/picture-gate";
import type { Picture } from "@/components/factories/image-tool";
import { Button, centred, CropBox, ErrorNote, NumberField, Outputs, SelectField, Split, useJob, useObjectUrl, type Rect } from "@/components/kit";
import { extensionFor, renamed } from "@/lib/files";
import { makeCanvas, sameFormat, toBlob } from "@/lib/image";

const shapes = { free: "Any shape", "1": "Square 1:1", [String(4 / 5)]: "Portrait 4:5", [String(16 / 9)]: "Wide 16:9", [String(9 / 16)]: "Story 9:16", [String(4 / 3)]: "4:3", [String(3 / 2)]: "3:2" };

function Cropper({ picture, reset }: { picture: Picture; reset: () => void }) {
  const { width, height, image, file } = picture;
  const [shape, setShape] = useState("free");
  const [rect, setRect] = useState<Rect>(() => centred(width, height, null, 0.8));
  const aspect = shape === "free" ? null : Number(shape);
  const url = useObjectUrl(file);

  const { data, error } = useJob(
    async () => {
      const { canvas, context } = makeCanvas(rect.width, rect.height);
      context.drawImage(image, Math.round(rect.x), Math.round(rect.y), canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
      const blob = await toBlob(canvas, sameFormat(file));
      return [{ name: renamed(file.name, "cropped", extensionFor(blob.type)), blob }];
    },
    [rect],
    150,
  );
  const edit = (key: keyof Rect) => (value: number) => {
    if (Number.isNaN(value)) return;
    const next = { ...rect, [key]: Math.max(key === "x" || key === "y" ? 0 : 1, value) };
    if (aspect && key === "width") next.height = next.width / aspect;
    if (aspect && key === "height") next.width = next.height * aspect;
    if (next.x + next.width <= width + 0.5 && next.y + next.height <= height + 0.5) setRect(next);
  };

  return (
    <Split>
      <CropBox width={width} height={height} value={rect} onChange={setRect} aspect={aspect}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {/hei[cf]/i.test(file.type) || !url ? <canvas ref={(node) => drawInto(node, picture)} /> : <img src={url} alt="" draggable={false} />}
      </CropBox>
      <div className="stack">
        <SelectField
          label="Shape"
          value={shape}
          choices={shapes}
          onChange={(next) => {
            setShape(next);
            setRect(centred(width, height, next === "free" ? null : Number(next), next === "free" ? 0.8 : 1));
          }}
        />
        <div className="options">
          {(["width", "height", "x", "y"] as const).map((key) => (
            <NumberField key={key} label={{ width: "Width", height: "Height", x: "From left", y: "From top" }[key]} unit="px" value={Math.round(rect[key])} onChange={edit(key)} />
          ))}
        </div>
        {error && <ErrorNote>{error}</ErrorNote>}
        <Outputs outputs={data ?? []} />
        <Button variant="quiet" onClick={reset}>
          Use another picture
        </Button>
      </div>
    </Split>
  );
}

function drawInto(node: HTMLCanvasElement | null, { image, width, height }: Picture) {
  if (!node || node.width === width) return;
  node.width = width;
  node.height = height;
  node.getContext("2d")?.drawImage(image, 0, 0);
}

export default function CropImage() {
  return <PictureGate>{(picture, reset) => <Cropper picture={picture} reset={reset} />}</PictureGate>;
}
