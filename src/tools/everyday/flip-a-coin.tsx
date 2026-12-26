"use client";

import { useState } from "react";
import { Button, Results } from "@/components/kit";
import { randomInt } from "@/lib/random";

export default function FlipACoin() {
  const [flips, setFlips] = useState<("Heads" | "Tails")[]>([]);
  const heads = flips.filter((flip) => flip === "Heads").length;
  return (
    <div className="stack narrow">
      <div className="center">
        <button type="button" className="coin" key={flips.length} onClick={() => setFlips([randomInt(2) ? "Heads" : "Tails", ...flips])} aria-label="Flip the coin">
          {flips[0] ?? "Flip"}
        </button>
        <p aria-live="polite">{flips[0] ? `It is ${flips[0].toLowerCase()}.` : "Tap the coin."}</p>
      </div>
      {flips.length > 1 && (
        <>
          <Results
            rows={[
              ["Heads", `${heads} (${Math.round((heads / flips.length) * 100)}%)`],
              ["Tails", `${flips.length - heads} (${Math.round((1 - heads / flips.length) * 100)}%)`],
            ]}
          />
          <Button variant="quiet" onClick={() => setFlips([])}>
            Start again
          </Button>
        </>
      )}
    </div>
  );
}
