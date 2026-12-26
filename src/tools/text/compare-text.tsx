"use client";

import { useState } from "react";
import { diffWordsWithSpace } from "diff";
import { AreaField, Button, Split, useIncomingText } from "@/components/kit";
import { plural } from "@/lib/format";

export default function CompareText() {
  const [before, setBefore] = useIncomingText();
  const [after, setAfter] = useState("");
  const parts = before && after ? diffWordsWithSpace(before, after) : [];
  const changes = parts.filter((part) => part.added || part.removed).length;
  return (
    <div className="stack">
      <Split>
        <AreaField label="First version" value={before} onChange={setBefore} />
        <AreaField label="Second version" value={after} onChange={setAfter} />
      </Split>
      {parts.length > 0 ? (
        <section className="stack" aria-label="Differences">
          <p>{changes ? `${plural(changes, "change")} found. Red was removed, green was added.` : "Both versions are the same."}</p>
          <div className="diff">
            {parts.map((part, i) => (part.added ? <ins key={i}>{part.value}</ins> : part.removed ? <del key={i}>{part.value}</del> : <span key={i}>{part.value}</span>))}
          </div>
        </section>
      ) : (
        <Button
          variant="quiet"
          onClick={() => {
            setBefore("The meeting is on Monday at 10.");
            setAfter("The meeting is on Tuesday at 11.");
          }}
        >
          Try an example
        </Button>
      )}
    </div>
  );
}
