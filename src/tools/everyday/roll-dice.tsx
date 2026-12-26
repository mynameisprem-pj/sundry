"use client";

import { useState } from "react";
import { Button, NumberField, Results, SelectField } from "@/components/kit";
import { randomInt } from "@/lib/random";

export default function RollDice() {
  const [sides, setSides] = useState("6");
  const [count, setCount] = useState(2);
  const [rolls, setRolls] = useState<number[]>([]);
  const amount = Math.min(20, Math.max(1, Math.floor(count) || 1));
  return (
    <div className="stack narrow">
      <div className="dice" aria-live="polite">
        {(rolls.length ? rolls : Array.from({ length: amount }, () => 0)).map((roll, i) => (
          <span key={i}>{roll || "?"}</span>
        ))}
      </div>
      {rolls.length > 1 && <Results rows={[["Total", rolls.reduce((a, b) => a + b, 0), "main"]]} />}
      <Button variant="primary" className="wide" onClick={() => setRolls(Array.from({ length: amount }, () => randomInt(Number(sides)) + 1))}>
        Roll
      </Button>
      <div className="options">
        <NumberField label="How many dice" value={count} onChange={setCount} min={1} max={20} step={1} />
        <SelectField label="Sides" value={sides} onChange={setSides} choices={{ "4": "4", "6": "6", "8": "8", "10": "10", "12": "12", "20": "20", "100": "100" }} />
      </div>
    </div>
  );
}
