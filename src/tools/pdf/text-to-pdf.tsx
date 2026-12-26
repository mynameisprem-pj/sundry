"use client";

import { useState } from "react";
import { AreaField, Button, defaultsOf, ErrorNote, messageOf, num, OptionsForm, Outputs, pick, Split, useIncomingText } from "@/components/kit";
import { wrapText } from "@/lib/canvas-text";
import type { Output } from "@/lib/files";
import { makeCanvas, toBlob } from "@/lib/image";
import { pdfLib, pdfOutput } from "@/lib/pdf";

const options = {
  font: pick("Font", "sans", { sans: "Sans", serif: "Serif", mono: "Mono" }),
  size: num("Text size", 12, { min: 6, max: 48, unit: "pt" }),
  margin: num("Margin", 20, { min: 5, max: 60, unit: "mm" }),
};
const plain = (text: string) => /^[\x20-\x7e\n]*$/.test(text);

/** Draws lines onto A4 pages. Plain English stays selectable, other scripts are drawn as pictures. */
async function build(text: string, font: "sans" | "serif" | "mono", size: number, marginMm: number) {
  const { PDFDocument, PageSizes, StandardFonts } = await pdfLib();
  const doc = await PDFDocument.create();
  const [width, height] = PageSizes.A4;
  const margin = (marginMm * 72) / 25.4;
  const lineHeight = size * 1.45;
  const source = text.replace(/\r/g, "").replace(/\t/g, "    ").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/…/g, "...");
  const perPage = Math.max(1, Math.floor((height - margin * 2) / lineHeight));

  if (plain(source)) {
    const face = await doc.embedFont({ sans: StandardFonts.Helvetica, serif: StandardFonts.TimesRoman, mono: StandardFonts.Courier }[font]);
    const lines = wrapText({ measureText: (t) => ({ width: face.widthOfTextAtSize(t, size) }) as TextMetrics }, source, width - margin * 2);
    for (let i = 0; i < lines.length; i += perPage) {
      const page = doc.addPage([width, height]);
      lines.slice(i, i + perPage).forEach((line, row) => page.drawText(line, { x: margin, y: height - margin - size - row * lineHeight, size, font: face }));
    }
    return doc;
  }
  const scale = 2.5;
  const css = `${size * scale}px ${{ sans: "system-ui, sans-serif", serif: "Georgia, serif", mono: "monospace" }[font]}`;
  const ruler = makeCanvas(1, 1).context;
  ruler.font = css;
  const lines = wrapText(ruler, source, (width - margin * 2) * scale);
  for (let i = 0; i < lines.length; i += perPage) {
    const { canvas, context } = makeCanvas(width * scale, height * scale);
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#000";
    context.font = css;
    lines.slice(i, i + perPage).forEach((line, row) => context.fillText(line, margin * scale, (margin + size + row * lineHeight) * scale));
    const picture = await doc.embedJpg(await (await toBlob(canvas, "image/jpeg", 0.9)).arrayBuffer());
    doc.addPage([width, height]).drawImage(picture, { x: 0, y: 0, width, height });
  }
  return doc;
}

export default function TextToPdf() {
  const [text, setText] = useIncomingText();
  const [values, setValues] = useState(() => defaultsOf(options));
  const [outputs, setOutputs] = useState<Output[]>([]);
  const [error, setError] = useState("");
  return (
    <Split>
      <AreaField
        label="Your text"
        value={text}
        rows={18}
        placeholder="Type or paste here"
        onChange={(next) => {
          setText(next);
          setOutputs([]);
        }}
      />
      <div className="stack">
        <OptionsForm
          options={options}
          values={values}
          onChange={(next) => {
            setValues(next);
            setOutputs([]);
          }}
        />
        {error && <ErrorNote>{error}</ErrorNote>}
        {outputs.length ? (
          <Outputs outputs={outputs} />
        ) : (
          <Button
            variant="primary"
            className="wide"
            disabled={!text.trim()}
            onClick={async () => {
              setError("");
              try {
                if (!(values.size >= 6 && values.margin >= 5 && values.margin <= 60)) throw new Error("Check the text size and margin.");
                setOutputs([await pdfOutput(await build(text, values.font, values.size, values.margin), "text.pdf")]);
              } catch (problem) {
                setError(messageOf(problem));
              }
            }}
          >
            Make PDF
          </Button>
        )}
      </div>
    </Split>
  );
}
