"use client";

import { useState } from "react";
import { PictureGate } from "@/components/factories/picture-gate";
import type { Picture } from "@/components/factories/image-tool";
import { Button, Note, Outputs, Results, Split, useJob, type Row } from "@/components/kit";
import { extensionFor, renamed } from "@/lib/files";
import { formatBytes } from "@/lib/format";
import { drawScaled, sameFormat, toBlob } from "@/lib/image";

const show = (value: unknown): string =>
  value instanceof Date ? value.toLocaleString() : Array.isArray(value) ? value.map(show).join(", ") : typeof value === "number" ? String(Math.round(value * 1e6) / 1e6) : String(value);

function Details({ picture, reset }: { picture: Picture; reset: () => void }) {
  const [cleaned, setCleaned] = useState(false);
  const { file, width, height, image } = picture;
  const { data: found } = useJob(async () => {
    const { default: exifr } = await import("exifr");
    return ((await exifr.parse(file, { gps: true }).catch(() => null)) ?? {}) as Record<string, unknown>;
  }, [file]);
  const { data: clean } = useJob(async () => {
    if (!cleaned) return null;
    const blob = await toBlob(drawScaled(image, width, height).canvas, sameFormat(file), 0.95);
    return [{ name: renamed(file.name, "clean", extensionFor(blob.type)), blob }];
  }, [cleaned]);

  const { latitude, longitude } = (found ?? {}) as { latitude?: number; longitude?: number };
  const located = typeof latitude === "number" && typeof longitude === "number";
  const rows: Row[] = [
    ["Name", file.name],
    ["Size", `${width} × ${height} px, ${formatBytes(file.size)}`],
    ["Type", file.type || "Unknown"],
    ...Object.entries(found ?? {})
      .filter(([, value]) => value !== null && typeof value !== "object" || value instanceof Date || (Array.isArray(value) && value.length < 5))
      .map(([key, value]): Row => [key.replace(/([a-z])([A-Z])/g, "$1 $2"), show(value).slice(0, 120)]),
  ];
  return (
    <Split>
      <Results rows={rows} />
      <div className="stack">
        {located ? (
          <p className="error-note">
            This photo says where it was taken.{" "}
            <a href={`https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=15/${latitude}/${longitude}`} target="_blank" rel="noreferrer">
              See it on a map
            </a>
          </p>
        ) : (
          <Note>No location was found in this photo.</Note>
        )}
        <Button variant="primary" className="wide" onClick={() => setCleaned(true)}>
          Remove hidden details
        </Button>
        <Outputs outputs={clean ?? []} />
        <Button variant="quiet" onClick={reset}>
          Check another photo
        </Button>
      </div>
    </Split>
  );
}

export default function PhotoDetails() {
  return <PictureGate>{(picture, reset) => <Details picture={picture} reset={reset} />}</PictureGate>;
}
