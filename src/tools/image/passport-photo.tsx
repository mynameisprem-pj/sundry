"use client";

import { useState } from "react";
import { PictureGate } from "@/components/factories/picture-gate";
import type { Picture } from "@/components/factories/image-tool";
import { Button, centred, CropBox, ErrorNote, Note, Outputs, SelectField, Split, useJob, useObjectUrl, type Rect } from "@/components/kit";
import { makeCanvas, toBlob } from "@/lib/image";
import { drawScaled } from "@/lib/image";

const sizes = {
  "35x45": "35 × 45 mm (India, UK, EU, most visas)",
  "51x51": "2 × 2 in (US, Indian passport)",
  "50x70": "50 × 70 mm (Canada)",
  "33x48": "33 × 48 mm (China)",
  "25x32": "25 × 32 mm (stamp size)",
};
const PER_MM = 300 / 25.4;

function Maker({ picture, reset }: { picture: Picture; reset: () => void }) {
  const [size, setSize] = useState<keyof typeof sizes>("35x45");
  const [w, h] = size.split("x").map(Number);
  const [rect, setRect] = useState<Rect>(() => centred(picture.width, picture.height, w / h, 0.9));
  const [preview] = useState(() => drawScaled(picture.image, picture.width, picture.height).canvas);
  const { data: shown } = useJob(() => toBlob(preview, "image/jpeg"), [preview]);
  const url = useObjectUrl(shown);

  const { data, error } = useJob(
    async () => {
      const single = makeCanvas(w * PER_MM, h * PER_MM);
      single.context.fillStyle = "#fff";
      single.context.fillRect(0, 0, single.canvas.width, single.canvas.height);
      single.context.drawImage(picture.image, rect.x, rect.y, rect.width, rect.height, 0, 0, single.canvas.width, single.canvas.height);
      // A 6 × 4 inch sheet that any photo shop can print.
      const sheet = makeCanvas(1800, 1200);
      sheet.context.fillStyle = "#fff";
      sheet.context.fillRect(0, 0, 1800, 1200);
      sheet.context.strokeStyle = "#bbb";
      const gap = 24;
      const columns = Math.floor((1800 - gap) / (single.canvas.width + gap));
      const rows = Math.floor((1200 - gap) / (single.canvas.height + gap));
      const left = (1800 - columns * (single.canvas.width + gap) + gap) / 2;
      const top = (1200 - rows * (single.canvas.height + gap) + gap) / 2;
      for (let row = 0; row < rows; row++)
        for (let column = 0; column < columns; column++) {
          const x = left + column * (single.canvas.width + gap);
          const y = top + row * (single.canvas.height + gap);
          sheet.context.drawImage(single.canvas, x, y);
          sheet.context.strokeRect(x, y, single.canvas.width, single.canvas.height);
        }
      return [
        { name: `passport-photo-${size}mm.jpg`, blob: await toBlob(single.canvas, "image/jpeg", 0.95) },
        { name: "passport-sheet-6x4in.jpg", blob: await toBlob(sheet.canvas, "image/jpeg", 0.95) },
      ];
    },
    [rect, size],
    200,
  );

  return (
    <Split>
      <CropBox width={picture.width} height={picture.height} value={rect} onChange={setRect} aspect={w / h}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {url && <img src={url} alt="" draggable={false} />}
      </CropBox>
      <div className="stack">
        <SelectField
          label="Photo size"
          value={size}
          choices={sizes}
          onChange={(next) => {
            const [nw, nh] = next.split("x").map(Number);
            setSize(next);
            setRect(centred(picture.width, picture.height, nw / nh, 0.9));
          }}
        />
        <Note>Keep the head centred, filling about 70% of the height. Print the 6 × 4 inch sheet at full size.</Note>
        {error && <ErrorNote>{error}</ErrorNote>}
        <Outputs outputs={data ?? []} zipName="passport-photos.zip" />
        <Button variant="quiet" onClick={reset}>
          Use another photo
        </Button>
      </div>
    </Split>
  );
}

export default function PassportPhoto() {
  return <PictureGate>{(picture, reset) => <Maker picture={picture} reset={reset} />}</PictureGate>;
}
