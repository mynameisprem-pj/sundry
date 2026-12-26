"use client";

import { Printer } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Actions, Button, CopyButton, ErrorNote, FileDrop, Note, Progress, SaveTextButton, useJob } from "@/components/kit";
import { baseName } from "@/lib/files";
import { printHtml } from "@/lib/print";
import { readWord, WORD_ACCEPT } from "@/lib/word";

export default function WordViewer() {
  const page = useRef<HTMLDivElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const { data, error } = useJob(() => (file ? readWord(file) : null), [file]);
  useEffect(() => {
    if (page.current) page.current.innerHTML = data?.html ?? "";
  }, [data]);
  if (!file) return <FileDrop accept={WORD_ACCEPT} label="Choose a Word document" onFiles={([chosen]) => setFile(chosen)} />;
  return (
    <div className="stack">
      {error && <ErrorNote>{error}</ErrorNote>}
      {!data && !error && <Progress label="Opening" />}
      {data && (
        <Actions>
          <Button variant="primary" onClick={() => printHtml(data.html)}>
            <Printer aria-hidden />
            Print or save as PDF
          </Button>
          <CopyButton text={data.text} label="Copy text" />
          <CopyButton text={data.html} label="Copy HTML" />
          <SaveTextButton text={data.text} name={`${baseName(file.name)}.txt`} />
        </Actions>
      )}
      <div ref={page} className="prose narrow" />
      <Note>Shows the words, headings, tables and pictures. Exact page layout is not kept.</Note>
      <Button variant="quiet" onClick={() => setFile(null)}>
        Open another document
      </Button>
    </div>
  );
}
