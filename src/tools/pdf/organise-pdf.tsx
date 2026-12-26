"use client";

import { ArrowLeft, ArrowRight, RotateCw, Trash2 } from "lucide-react";
import { useState } from "react";
import { Actions, Button, ErrorNote, FileDrop, messageOf, Outputs, Progress } from "@/components/kit";
import { renamed, type Output } from "@/lib/files";
import { drawPage, openPdf, PDF_ACCEPT, pdfLib, pdfOutput, readPdf } from "@/lib/pdf";

interface Page {
  index: number;
  turn: number;
  picture: string;
}

export default function OrganisePdf() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<Page[]>([]);
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Output[]>([]);

  async function open([chosen]: File[]) {
    setError("");
    setBusy(0);
    try {
      const doc = await readPdf(chosen);
      const loaded: Page[] = [];
      for (let number = 1; number <= doc.numPages; number++) {
        const { canvas } = await drawPage(doc, number, 0.35);
        loaded.push({ index: number - 1, turn: 0, picture: canvas.toDataURL("image/jpeg", 0.7) });
        setBusy(number / doc.numPages);
      }
      setPages(loaded);
      setFile(chosen);
    } catch (problem) {
      setError(messageOf(problem));
    } finally {
      setBusy(null);
    }
  }

  function change(next: Page[]) {
    setPages(next);
    setResult([]);
  }
  const move = (from: number, to: number) => {
    const next = [...pages];
    next.splice(to, 0, ...next.splice(from, 1));
    change(next);
  };

  async function save() {
    if (!file) return;
    setError("");
    try {
      const { PDFDocument, degrees } = await pdfLib();
      const source = await openPdf(file);
      const target = await PDFDocument.create();
      const copies = await target.copyPages(source, pages.map((page) => page.index));
      copies.forEach((page, i) => {
        page.setRotation(degrees((page.getRotation().angle + pages[i].turn) % 360));
        target.addPage(page);
      });
      setResult([await pdfOutput(target, renamed(file.name, "organised", "pdf"))]);
    } catch (problem) {
      setError(messageOf(problem));
    }
  }

  if (!file) {
    return (
      <div className="stack">
        <FileDrop accept={PDF_ACCEPT} onFiles={open} label="Choose a PDF" />
        {busy !== null && <Progress label="Opening" value={busy} />}
        {error && <ErrorNote>{error}</ErrorNote>}
      </div>
    );
  }
  return (
    <div className="stack">
      <ol className="page-grid">
        {pages.map((page, position) => (
          <li key={page.index}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={page.picture} alt={`Page ${page.index + 1}`} style={{ rotate: `${page.turn}deg` }} />
            <div>
              <button type="button" className="icon-button" disabled={!position} onClick={() => move(position, position - 1)} aria-label={`Move page ${page.index + 1} earlier`}>
                <ArrowLeft aria-hidden />
              </button>
              <button
                type="button"
                className="icon-button"
                onClick={() => change(pages.map((item) => (item === page ? { ...item, turn: (item.turn + 90) % 360 } : item)))}
                aria-label={`Turn page ${page.index + 1}`}
              >
                <RotateCw aria-hidden />
              </button>
              <button type="button" className="icon-button" disabled={pages.length === 1} onClick={() => change(pages.filter((item) => item !== page))} aria-label={`Delete page ${page.index + 1}`}>
                <Trash2 aria-hidden />
              </button>
              <button type="button" className="icon-button" disabled={position === pages.length - 1} onClick={() => move(position, position + 1)} aria-label={`Move page ${page.index + 1} later`}>
                <ArrowRight aria-hidden />
              </button>
            </div>
          </li>
        ))}
      </ol>
      {error && <ErrorNote>{error}</ErrorNote>}
      {result.length ? (
        <Outputs outputs={result} />
      ) : (
        <Actions>
          <Button variant="primary" onClick={save}>
            Save new PDF
          </Button>
          <Button onClick={() => setFile(null)}>Use another PDF</Button>
        </Actions>
      )}
    </div>
  );
}
