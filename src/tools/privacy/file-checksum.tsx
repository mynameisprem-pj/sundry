"use client";

import { useState } from "react";
import { Button, CopyButton, ErrorNote, FileDrop, Progress, Results, TextField, useJob } from "@/components/kit";
import { hashBytes, md5 } from "@/lib/crypto";

export default function FileChecksum() {
  const [file, setFile] = useState<File | null>(null);
  const [expected, setExpected] = useState("");
  const { data, error } = useJob(async () => {
    if (!file) return null;
    if (file.size > 1024 ** 3) throw new Error("Choose a file under 1 GB.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const [sha256, sha1, sha512] = await Promise.all((["SHA-256", "SHA-1", "SHA-512"] as const).map((name) => hashBytes(bytes, name)));
    return { "SHA-256": sha256, "SHA-1": sha1, "SHA-512": sha512, MD5: md5(bytes) };
  }, [file]);
  if (!file) return <FileDrop onFiles={([chosen]) => setFile(chosen)} />;
  const wanted = expected.trim().toLowerCase();
  const match = data && wanted ? Object.entries(data).find(([, hash]) => hash === wanted) : null;
  return (
    <div className="stack narrow">
      <p>
        <strong>{file.name}</strong>
      </p>
      {error && <ErrorNote>{error}</ErrorNote>}
      {!data && !error && <Progress label="Reading" />}
      {data && (
        <>
          <TextField label="Compare with the one you were given" value={expected} onChange={setExpected} className="mono" />
          {wanted && (match ? <Results rows={[["The file is genuine", `${match[0]} matches`, "main"]]} /> : <ErrorNote>This does not match. The file may be damaged or changed.</ErrorNote>)}
          <Results rows={Object.entries(data)} />
          <CopyButton text={data["SHA-256"]} label="Copy SHA-256" />
        </>
      )}
      <Button variant="quiet" onClick={() => setFile(null)}>
        Check another file
      </Button>
    </div>
  );
}
