"use client";

import { useState } from "react";
import { ErrorNote, Results, SelectField, Split, TextField } from "@/components/kit";
import { parseBase } from "@/lib/numbers";

const bases = { "10": "Decimal", "2": "Binary", "16": "Hex", "8": "Octal" };

export default function NumberBaseConverter() {
  const [text, setText] = useState("255");
  const [base, setBase] = useState<keyof typeof bases>("10");
  let value: bigint | null = null;
  let problem = "";
  try {
    if (text.trim()) value = parseBase(text, Number(base));
  } catch (error) {
    problem = (error as Error).message;
  }
  return (
    <Split>
      <div className="stack">
        <TextField label="Number" value={text} onChange={setText} className="mono" />
        <SelectField label="It is written in" value={base} onChange={setBase} choices={bases} />
      </div>
      <div>
        {problem && <ErrorNote>{problem}</ErrorNote>}
        {value !== null && (
          <Results
            rows={[
              ["Decimal (base 10)", value.toString(10)],
              ["Binary (base 2)", value.toString(2).replace(/\B(?=(\d{4})+$)/g, " ")],
              ["Hexadecimal (base 16)", value.toString(16).toUpperCase()],
              ["Octal (base 8)", value.toString(8)],
              ["Base 36", value.toString(36)],
            ]}
          />
        )}
      </div>
    </Split>
  );
}
