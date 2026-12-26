"use client";

import { useStored } from "@/lib/storage";
import { RangeField } from "@/components/kit";

/** A bank card is 85.6 mm wide everywhere in the world, which makes it a handy reference. */
const CARD = 85.6;

export default function Ruler() {
  const [perMm, setPerMm] = useStored("ruler", 96 / 25.4);
  const length = 300;
  return (
    <div className="stack">
      <div style={{ overflowX: "auto" }}>
        <svg width={length * perMm + 20} height="90" role="img" aria-label="Ruler in centimetres" style={{ background: "var(--sun)", color: "var(--sun-ink)", display: "block" }}>
          {Array.from({ length: length + 1 }, (_, mm) => (
            <g key={mm} transform={`translate(${10 + mm * perMm} 0)`}>
              <line y2={mm % 10 === 0 ? 34 : mm % 5 === 0 ? 24 : 14} stroke="currentColor" />
              {mm % 10 === 0 && (
                <text y="54" textAnchor="middle" fontSize="15" fontWeight="600" fill="currentColor">
                  {mm / 10}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
      <div className="stack narrow">
        <p>Screens differ, so set yours once: hold a bank card against the box and move the slider until they match.</p>
        <div style={{ width: CARD * perMm, height: 53.98 * perMm, border: "2px solid var(--ink)", borderRadius: 3.2 * perMm, maxWidth: "none" }} />
        <RangeField label="Match the card" value={Math.round(perMm * 100) / 100} min={2} max={12} step={0.01} onChange={setPerMm} />
      </div>
    </div>
  );
}
