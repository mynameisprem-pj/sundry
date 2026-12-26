"use client";

import { ClipboardPaste } from "lucide-react";
import { useState } from "react";
import { Button, ErrorNote, FileDrop, Outputs, SelectField, useJob } from "@/components/kit";
import { drawScaled, heightOf, loadImage, toBlob, widthOf } from "@/lib/image";
import { extensionFor } from "@/lib/files";

const formats = { "image/png": "PNG", "image/jpeg": "JPG", "image/webp": "WebP" };

export default function PasteImage() {
  const [source, setSource] = useState<Blob | null>(null);
  const [format, setFormat] = useState<keyof typeof formats>("image/png");
  const [problem, setProblem] = useState("");
  const { data, error } = useJob(async () => {
    if (!source) return [];
    const image = await loadImage(source);
    const blob = await toBlob(drawScaled(image, widthOf(image), heightOf(image)).canvas, format);
    return [{ name: `pasted-image.${extensionFor(format)}`, blob }];
  }, [source, format]);

  async function paste() {
    setProblem("");
    try {
      for (const item of await navigator.clipboard.read()) {
        const type = item.types.find((name) => name.startsWith("image/"));
        if (type) return setSource(await item.getType(type));
      }
      setProblem("There is no picture on the clipboard. Copy one first.");
    } catch {
      setProblem("The browser blocked the button. Press Ctrl+V or ⌘V instead.");
    }
  }

  return (
    <div className="stack narrow">
      <Button variant="primary" className="wide" onClick={paste}>
        <ClipboardPaste aria-hidden />
        Paste picture
      </Button>
      <FileDrop accept="image/*" onFiles={([file]) => setSource(file)} label={source ? "Or choose another" : "Or press Ctrl+V anywhere"} compact />
      {(problem || error) && <ErrorNote>{problem || error}</ErrorNote>}
      {source && <SelectField label="Save as" value={format} onChange={setFormat} choices={formats} />}
      <Outputs outputs={data ?? []} />
    </div>
  );
}
