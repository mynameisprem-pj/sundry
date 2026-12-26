"use client";

import { useState } from "react";
import { Button, DataTable, ErrorNote, FileDrop, Progress, SelectField, useJob } from "@/components/kit";
import { readWorkbook, SHEET_ACCEPT } from "@/lib/sheet";

export default function ExcelViewer() {
  const [file, setFile] = useState<File | null>(null);
  const [open, setOpen] = useState("0");
  const { data, error } = useJob(() => (file ? readWorkbook(file) : null), [file]);
  if (!file) return <FileDrop accept={SHEET_ACCEPT} label="Choose an Excel file" onFiles={([chosen]) => setFile(chosen)} />;
  return (
    <div className="stack">
      {error && <ErrorNote>{error}</ErrorNote>}
      {!data && !error && <Progress label="Opening" />}
      {data && data.length > 1 && <SelectField label="Sheet" value={open} onChange={setOpen} choices={Object.fromEntries(data.map(({ name }, i) => [`${i}`, name]))} />}
      {data && <DataTable key={open} rows={data[Number(open)]?.rows ?? []} />}
      <Button
        variant="quiet"
        onClick={() => {
          setFile(null);
          setOpen("0");
        }}
      >
        Open another file
      </Button>
    </div>
  );
}
