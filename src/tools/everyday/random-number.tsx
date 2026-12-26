"use client";

import { useState } from "react";
import { Button, CopyButton, defaultsOf, ErrorNote, flag, num, OptionsForm, Split } from "@/components/kit";
import { randomInt } from "@/lib/random";

const options = { low: num("From", 1, { step: 1 }), high: num("To", 100, { step: 1 }), count: num("How many", 1, { min: 1, max: 1000, step: 1 }), unique: flag("No repeats", true), sort: flag("Put them in order") };

function draw({ low, high, count, unique, sort }: { low: number; high: number; count: number; unique: boolean; sort: boolean }) {
  const size = high - low + 1;
  if (![low, high, count].every(Number.isInteger)) throw new Error("Use whole numbers.");
  if (size < 1) throw new Error("“To” must be larger than “From”.");
  if (size > 2 ** 32) throw new Error("That range is too wide.");
  if (count < 1 || count > 1000) throw new Error("Choose from 1 to 1000 numbers.");
  if (unique && count > size) throw new Error(`There are only ${size} different numbers in that range.`);
  const picked: number[] = [];
  const seen = new Set<number>();
  while (picked.length < count) {
    const value = low + randomInt(size);
    if (unique && seen.has(value)) continue;
    seen.add(value);
    picked.push(value);
  }
  return sort ? picked.sort((a, b) => a - b) : picked;
}

export default function RandomNumber() {
  const [values, setValues] = useState(() => defaultsOf(options));
  const [numbers, setNumbers] = useState<number[]>([]);
  const [error, setError] = useState("");
  return (
    <Split>
      <div className="stack">
        <OptionsForm options={options} values={values} onChange={setValues} />
        <Button
          variant="primary"
          className="wide"
          onClick={() => {
            try {
              setNumbers(draw(values));
              setError("");
            } catch (problem) {
              setError((problem as Error).message);
            }
          }}
        >
          Pick
        </Button>
        {error && <ErrorNote>{error}</ErrorNote>}
      </div>
      <div className="stack" aria-live="polite">
        {numbers.length === 1 && <p className="big-number">{numbers[0]}</p>}
        {numbers.length > 1 && <p className="diff">{numbers.join(", ")}</p>}
        {numbers.length > 0 && <CopyButton text={numbers.join(", ")} />}
      </div>
    </Split>
  );
}
