"use client";

import { useState } from "react";
import { Button, DataTable, ErrorNote, FileDrop, useJob } from "@/components/kit";

export default function CsvViewer() {
  const [file, setFile] = useState<File | null>(null);
  const { data, error } = useJob(async () => {
    if (!file) return null;
    const { default: Papa } = await import("papaparse");
    const rows = Papa.parse<string[]>(await file.text(), { skipEmptyLines: true }).data;
    if (!rows.length) throw new Error("This file has no rows.");
    return rows;
  }, [file]);
  if (!file) return <FileDrop accept=".csv,.tsv,.txt,text/csv" label="Choose a CSV file" onFiles={([chosen]) => setFile(chosen)} />;
  return (
    <div className="stack">
      {error && <ErrorNote>{error}</ErrorNote>}
      {data && <DataTable key={file.name + file.lastModified} rows={data} />}
      <Button variant="quiet" onClick={() => setFile(null)}>
        Open another file
      </Button>
    </div>
  );
}
