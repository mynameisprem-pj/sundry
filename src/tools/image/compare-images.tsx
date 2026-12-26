"use client";

import { useState } from "react";
import { Button, FileDrop, RangeField, Split, useObjectUrl } from "@/components/kit";

export default function CompareImages() {
  const [before, setBefore] = useState<File | null>(null);
  const [after, setAfter] = useState<File | null>(null);
  const [position, setPosition] = useState(50);
  const beforeUrl = useObjectUrl(before);
  const afterUrl = useObjectUrl(after);
  if (!beforeUrl || !afterUrl) {
    return (
      <Split>
        {before ? <p>{before.name} is on the left.</p> : <FileDrop accept="image/*" label="Choose the first picture" onFiles={([file]) => setBefore(file)} />}
        {before && <FileDrop accept="image/*" label="Choose the second picture" onFiles={([file]) => setAfter(file)} />}
      </Split>
    );
  }
  return (
    <div className="stack">
      <div className="compare">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={beforeUrl} alt="First picture" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={afterUrl} alt="Second picture" style={{ clipPath: `inset(0 0 0 ${position}%)` }} />
        <hr style={{ left: `${position}%` }} />
      </div>
      <RangeField label="Move the divider" value={position} onChange={setPosition} min={0} max={100} unit="%" />
      <Button
        variant="quiet"
        onClick={() => {
          setBefore(null);
          setAfter(null);
        }}
      >
        Compare other pictures
      </Button>
    </div>
  );
}
