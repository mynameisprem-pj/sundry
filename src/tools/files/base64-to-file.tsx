"use client";

import { useState } from "react";
import { AreaField, ErrorNote, Outputs, Split, TextField, useIncomingText, useJob } from "@/components/kit";
import { dataUrlToBlob, extensionFor } from "@/lib/files";

export default function Base64ToFile() {
  const [text, setText] = useIncomingText();
  const [name, setName] = useState("");
  const { data, error } = useJob(() => {
    const value = text.trim();
    if (!value) return [];
    try {
      const blob = dataUrlToBlob(value.startsWith("data:") ? value : `data:application/octet-stream;base64,${value}`);
      return [{ name: name.trim() || `file.${blob.type === "application/octet-stream" ? "bin" : extensionFor(blob.type)}`, blob }];
    } catch {
      throw new Error("This is not valid Base64. Check that all of it was copied.");
    }
  }, [text, name]);
  return (
    <Split>
      <div className="stack">
        <AreaField label="Base64 or data URL" value={text} onChange={setText} mono />
        <TextField label="Save as" value={name} onChange={setName} placeholder="report.pdf" />
      </div>
      <div>
        {error && <ErrorNote>{error}</ErrorNote>}
        <Outputs outputs={data ?? []} />
      </div>
    </Split>
  );
}
