"use client";

import { useState } from "react";
import { Button, defaultsOf, ErrorNote, FileDrop, messageOf, OptionsForm, Outputs, Results, Split, str, type Row } from "@/components/kit";
import { renamed, type Output } from "@/lib/files";
import { formatBytes } from "@/lib/format";
import { openPdf, PDF_ACCEPT, pdfOutput } from "@/lib/pdf";

const options = { title: str("Title"), author: str("Author"), subject: str("Subject"), keywords: str("Keywords") };

export default function PdfDetails() {
  const [file, setFile] = useState<File | null>(null);
  const [facts, setFacts] = useState<Row[]>([]);
  const [values, setValues] = useState(() => defaultsOf(options));
  const [outputs, setOutputs] = useState<Output[]>([]);
  const [error, setError] = useState("");

  async function open([chosen]: File[]) {
    setError("");
    try {
      const doc = await openPdf(chosen);
      const { width, height } = doc.getPage(0).getSize();
      const mm = (points: number) => Math.round((points / 72) * 25.4);
      setFacts([
        ["Pages", doc.getPageCount()],
        ["Page size", `${mm(width)} × ${mm(height)} mm`],
        ["File size", formatBytes(chosen.size)],
        ["Made with", doc.getCreator() || doc.getProducer() || "Not recorded"],
        ["Created", doc.getCreationDate()?.toLocaleString() ?? "Not recorded"],
      ]);
      setValues({ title: doc.getTitle() ?? "", author: doc.getAuthor() ?? "", subject: doc.getSubject() ?? "", keywords: doc.getKeywords() ?? "" });
      setFile(chosen);
    } catch (problem) {
      setError(messageOf(problem));
    }
  }

  async function save() {
    try {
      const doc = await openPdf(file!);
      doc.setTitle(values.title);
      doc.setAuthor(values.author);
      doc.setSubject(values.subject);
      doc.setKeywords(values.keywords.split(",").map((word) => word.trim()).filter(Boolean));
      setOutputs([await pdfOutput(doc, renamed(file!.name, "details", "pdf"))]);
    } catch (problem) {
      setError(messageOf(problem));
    }
  }

  return (
    <div className="stack">
      {!file && <FileDrop accept={PDF_ACCEPT} label="Choose a PDF" onFiles={open} />}
      {error && <ErrorNote>{error}</ErrorNote>}
      {file && (
        <Split>
          <Results rows={facts} />
          <div className="stack">
            <OptionsForm
              options={options}
              values={values}
              onChange={(next) => {
                setValues(next);
                setOutputs([]);
              }}
            />
            {outputs.length ? (
              <Outputs outputs={outputs} />
            ) : (
              <Button variant="primary" className="wide" onClick={save}>
                Save details
              </Button>
            )}
          </div>
        </Split>
      )}
    </div>
  );
}
