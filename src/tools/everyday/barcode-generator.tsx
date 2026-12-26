"use client";

import { useState } from "react";
import { defaultsOf, ErrorNote, flag, OptionsForm, Outputs, pick, Split, str, useJob } from "@/components/kit";

const options = {
  text: str("Number or text", "890123456789"),
  format: pick("Type", "EAN13", { EAN13: "EAN-13 (shop products)", UPC: "UPC (US products)", CODE128: "Code 128 (any text)", CODE39: "Code 39", ITF14: "ITF-14 (cartons)", ISBN: "ISBN (books)" }),
  label: flag("Show the number", true),
};
const hints = {
  EAN13: "EAN-13 needs 12 digits. The 13th is worked out for you.",
  UPC: "UPC needs 11 digits. The 12th is worked out for you.",
  ITF14: "ITF-14 needs 13 digits. The 14th is worked out for you.",
  ISBN: "An ISBN has 12 or 13 digits and starts with 978 or 979.",
  CODE39: "Code 39 takes capital letters, digits and - . $ / + % only.",
  CODE128: "Code 128 takes plain letters, digits and symbols.",
};

export default function BarcodeGenerator() {
  const [values, setValues] = useState(() => defaultsOf(options));
  const { data, error } = useJob(async () => {
    const { text, format, label } = values;
    if (!text.trim()) return [];
    const { default: JsBarcode } = await import("jsbarcode");
    const value = format === "ISBN" ? text.replace(/[\s-]/g, "") : text.trim();
    if (format === "ISBN" && !/^97[89]\d{9,10}$/.test(value)) throw new Error(hints.ISBN);
    const canvas = document.createElement("canvas");
    let valid = false;
    try {
      JsBarcode(canvas, value, { format: format === "ISBN" ? "EAN13" : format, displayValue: label, width: 4, height: 180, fontSize: 36, margin: 24, valid: (ok) => (valid = ok) });
    } catch {
      valid = false;
    }
    if (!valid) throw new Error(`That does not fit this type. ${hints[format]}`);
    return [{ name: `barcode-${value.replace(/\W+/g, "-")}.png`, blob: await new Promise<Blob>((resolve) => canvas.toBlob((blob) => resolve(blob!))) }];
  }, [values]);
  return (
    <Split>
      <OptionsForm options={options} values={values} onChange={setValues} />
      <div>
        {error && <ErrorNote>{error}</ErrorNote>}
        <Outputs outputs={data ?? []} />
      </div>
    </Split>
  );
}
