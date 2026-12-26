"use client";

import { useRef, useState } from "react";
import { Button, centred, CropBox, DrawPad, ErrorNote, FileDrop, messageOf, NumberField, Outputs, Progress, SelectField, Split, useJob, type Rect, type Stroke } from "@/components/kit";
import { renamed, type Output } from "@/lib/files";
import { toBlob } from "@/lib/image";
import { drawPage, openPdf, PDF_ACCEPT, pdfLib, pdfOutput, readPdf } from "@/lib/pdf";
import { trimCanvas } from "@/lib/trim";

export default function SignPdf() {
  const pad = useRef<HTMLCanvasElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [number, setNumber] = useState(1);
  const [source, setSource] = useState<"draw" | "upload">("draw");
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [picture, setPicture] = useState<File | null>(null);
  const [rect, setRect] = useState<Rect | null>(null);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Output[]>([]);

  const { data: view, error: viewError } = useJob(async () => {
    if (!file) return null;
    const doc = await readPdf(file);
    if (!(number >= 1 && number <= doc.numPages)) throw new Error(`Choose a page from 1 to ${doc.numPages}.`);
    const { canvas, width, height } = await drawPage(doc, number, 1.5);
    setRect((current) => current ?? { ...centred(width, height, 3, 0.35), y: height * 0.75 });
    return { url: canvas.toDataURL("image/jpeg", 0.85), width, height, pages: doc.numPages };
  }, [file, number]);

  async function sign() {
    if (!file || !rect || !view) return;
    setError("");
    try {
      const { degrees } = await pdfLib();
      const doc = await openPdf(file);
      let mark;
      if (source === "draw") mark = await doc.embedPng(await (await toBlob(trimCanvas(pad.current!, 6))).arrayBuffer());
      else if (picture) mark = await (picture.type === "image/png" ? doc.embedPng(await picture.arrayBuffer()) : doc.embedJpg(await picture.arrayBuffer()));
      if (!mark) return;
      const page = doc.getPage(number - 1);
      const fit = Math.min(rect.width / mark.width, rect.height / mark.height);
      const [w, h] = [mark.width * fit, mark.height * fit];
      // Where the signature sits as the reader sees the page, then turned back into page space.
      const left = rect.x + (rect.width - w) / 2;
      const top = rect.y + (rect.height - h) / 2;
      const box = page.getCropBox();
      const angle = ((page.getRotation().angle % 360) + 360) % 360;
      const place = {
        0: { x: box.x + left, y: box.y + box.height - top - h },
        90: { x: box.x + top + h, y: box.y + left },
        180: { x: box.x + box.width - left, y: box.y + top + h },
        270: { x: box.x + box.width - top - h, y: box.y + box.height - left },
      }[angle] ?? { x: left, y: box.height - top - h };
      page.drawImage(mark, { ...place, width: w, height: h, rotate: degrees(angle) });
      setResult([await pdfOutput(doc, renamed(file.name, "signed", "pdf"))]);
    } catch (problem) {
      setError(messageOf(problem));
    }
  }

  if (!file) return <FileDrop accept={PDF_ACCEPT} label="Choose a PDF to sign" onFiles={([chosen]) => setFile(chosen)} />;
  const ready = source === "draw" ? strokes.length > 0 : !!picture;
  return (
    <Split>
      <div className="stack">
        {view && view.pages > 1 && <NumberField label={`Page (of ${view.pages})`} value={number} onChange={setNumber} min={1} max={view.pages} step={1} />}
        {viewError && <ErrorNote>{viewError}</ErrorNote>}
        {!view && !viewError && <Progress label="Opening" />}
        {view && rect && (
          <CropBox
            width={view.width}
            height={view.height}
            value={rect}
            onChange={(next) => {
              setRect(next);
              setResult([]);
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={view.url} alt={`Page ${number}`} draggable={false} />
          </CropBox>
        )}
      </div>
      <div className="stack">
        <p>Place the box where the signature goes, then add your signature.</p>
        <SelectField label="Signature" value={source} onChange={setSource} choices={{ draw: "Draw it", upload: "Use a picture" }} />
        {source === "draw" ? (
          <>
            <DrawPad width={900} height={300} strokes={strokes} onChange={setStrokes} pen={{ color: "#111", size: 5 }} canvasRef={pad} label="Signature box" />
            <Button variant="quiet" onClick={() => setStrokes([])}>
              Clear signature
            </Button>
          </>
        ) : (
          <FileDrop accept="image/png,image/jpeg" compact label={picture?.name ?? "Choose a PNG or JPG"} onFiles={([chosen]) => setPicture(chosen)} />
        )}
        {error && <ErrorNote>{error}</ErrorNote>}
        {result.length ? (
          <Outputs outputs={result} />
        ) : (
          <Button variant="primary" className="wide" disabled={!ready || !view} onClick={sign}>
            Place signature
          </Button>
        )}
      </div>
    </Split>
  );
}
