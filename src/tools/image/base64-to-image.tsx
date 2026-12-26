"use client";

import { AreaField, Outputs, ErrorNote, Split, useIncomingText, useJob } from "@/components/kit";
import { dataUrlToBlob, extensionFor } from "@/lib/files";

const SIGNATURES: [string, string][] = [
  ["iVBOR", "image/png"],
  ["/9j/", "image/jpeg"],
  ["R0lG", "image/gif"],
  ["UklG", "image/webp"],
  ["PHN2", "image/svg+xml"],
];

export default function Base64ToImage() {
  const [text, setText] = useIncomingText();
  const { data, error } = useJob(() => {
    const value = text.trim().replace(/^url\(["']?|["']?\)$/g, "");
    if (!value) return [];
    const type = SIGNATURES.find(([start]) => value.startsWith(start))?.[1] ?? "image/png";
    let blob: Blob;
    try {
      blob = dataUrlToBlob(value.startsWith("data:") ? value : `data:${type};base64,${value}`);
    } catch {
      throw new Error("This is not valid Base64. Check that all of it was copied.");
    }
    return [{ name: `image.${extensionFor(blob.type)}`, blob }];
  }, [text]);
  return (
    <Split>
      <AreaField label="Base64 or data URL" value={text} onChange={setText} mono placeholder="data:image/png;base64,iVBORw0…" />
      <div>
        {error && <ErrorNote>{error}</ErrorNote>}
        <Outputs outputs={data ?? []} />
      </div>
    </Split>
  );
}
