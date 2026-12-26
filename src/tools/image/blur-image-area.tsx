"use client";

import { useState } from "react";
import { PictureGate } from "@/components/factories/picture-gate";
import type { Picture } from "@/components/factories/image-tool";
import { Actions, Button, centred, CropBox, Outputs, SelectField, Split, useJob, useObjectUrl, type Rect } from "@/components/kit";
import { extensionFor, renamed } from "@/lib/files";
import { drawScaled, makeCanvas, sameFormat, toBlob } from "@/lib/image";

type Style = "pixels" | "black";
type Area = Rect & { style: Style };

function cover(picture: Picture, areas: Area[]) {
  const { canvas, context } = drawScaled(picture.image, picture.width, picture.height);
  for (const area of areas) {
    if (area.style === "black") {
      context.fillStyle = "#000";
      context.fillRect(area.x, area.y, area.width, area.height);
      continue;
    }
    // Only about 8 blocks across, so the original cannot be worked out from the result.
    const block = Math.max(area.width, area.height) / 8;
    const small = makeCanvas(Math.ceil(area.width / block), Math.ceil(area.height / block));
    small.context.drawImage(canvas, area.x, area.y, area.width, area.height, 0, 0, small.canvas.width, small.canvas.height);
    context.imageSmoothingEnabled = false;
    context.drawImage(small.canvas, area.x, area.y, area.width, area.height);
  }
  return canvas;
}

function Editor({ picture, reset }: { picture: Picture; reset: () => void }) {
  const [areas, setAreas] = useState<Area[]>([]);
  const [rect, setRect] = useState<Rect>(() => centred(picture.width, picture.height, null, 0.3));
  const [style, setStyle] = useState<Style>("pixels");
  const { data } = useJob(async () => {
    const blob = await toBlob(cover(picture, areas), sameFormat(picture.file));
    return { name: renamed(picture.file.name, "hidden", extensionFor(blob.type)), blob };
  }, [areas]);
  const url = useObjectUrl(data?.blob);

  return (
    <Split>
      <CropBox width={picture.width} height={picture.height} value={rect} onChange={setRect}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {url ? <img src={url} alt="" draggable={false} /> : <canvas width={picture.width} height={picture.height} />}
      </CropBox>
      <div className="stack">
        <p>Place the box over a face, number or name, then hide it. Repeat for as many as you need.</p>
        <SelectField label="Hide with" value={style} onChange={setStyle} choices={{ pixels: "Pixels", black: "Black box" }} />
        <Actions>
          <Button variant="primary" onClick={() => setAreas([...areas, { ...rect, style }])}>
            Hide this area
          </Button>
          <Button disabled={!areas.length} onClick={() => setAreas(areas.slice(0, -1))}>
            Undo
          </Button>
        </Actions>
        {data && areas.length > 0 && <Outputs outputs={[data]} />}
        <Button variant="quiet" onClick={reset}>
          Use another picture
        </Button>
      </div>
    </Split>
  );
}

export default function BlurImageArea() {
  return <PictureGate>{(picture, reset) => <Editor picture={picture} reset={reset} />}</PictureGate>;
}
