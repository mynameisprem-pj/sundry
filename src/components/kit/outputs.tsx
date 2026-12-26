"use client";

import { Download, FileCheck2 } from "lucide-react";
import { useState } from "react";
import { saveBlob, zipOutputs, type Output } from "@/lib/files";
import { formatBytes } from "@/lib/format";
import { Actions, Button } from "./actions";
import { useObjectUrl } from "./hooks";

export function Preview({ output }: { output: Output }) {
  const url = useObjectUrl(output.blob);
  const { type } = output.blob;
  if (!url) return null;
  // eslint-disable-next-line @next/next/no-img-element
  if (type.startsWith("image/")) return <img className="preview checker" src={url} alt={`Preview of ${output.name}`} />;
  if (type.startsWith("video/")) return <video className="preview" src={url} controls playsInline />;
  if (type.startsWith("audio/")) return <audio src={url} controls />;
  return <FileCheck2 className="file-done" aria-hidden />;
}

/** Finished files with previews, sizes and download buttons. */
export function Outputs({ outputs, before, zipName = "sundry.zip" }: { outputs: Output[]; before?: number; zipName?: string }) {
  const [zipping, setZipping] = useState(false);
  if (!outputs.length) return null;
  const total = outputs.reduce((sum, { blob }) => sum + blob.size, 0);
  const saved = before ? Math.round((1 - total / before) * 100) : 0;
  const single = outputs.length === 1;

  return (
    <div className="outputs" data-testid="outputs">
      <ul className={single ? "single" : "many"}>
        {outputs.map((output, index) => (
          <li key={index}>
            <Preview output={output} />
            <div className="output-line">
              <span className="file-name">{output.name}</span>
              <span className="muted">{formatBytes(output.blob.size)}</span>
              {!single && (
                <button type="button" className="icon-button" onClick={() => saveBlob(output.blob, output.name)} aria-label={`Download ${output.name}`}>
                  <Download aria-hidden />
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {before !== undefined && (
        <p className="muted">
          {formatBytes(before)} before, {formatBytes(total)} now
          {saved > 0 && <b className="saved"> ({saved}% smaller)</b>}
        </p>
      )}
      <Actions>
        {single ? (
          <Button variant="primary" onClick={() => saveBlob(outputs[0].blob, outputs[0].name)}>
            <Download aria-hidden />
            Download
          </Button>
        ) : (
          <Button
            variant="primary"
            disabled={zipping}
            onClick={async () => {
              setZipping(true);
              try {
                saveBlob(await zipOutputs(outputs), zipName);
              } finally {
                setZipping(false);
              }
            }}
          >
            <Download aria-hidden />
            {zipping ? "Packing…" : `Download all ${outputs.length} as ZIP`}
          </Button>
        )}
      </Actions>
    </div>
  );
}
