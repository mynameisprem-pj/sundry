"use client";

import { useState } from "react";
import { AreaField, Button, CheckField, Split } from "@/components/kit";
import { randomInt } from "@/lib/random";
import { useStored } from "@/lib/storage";

const COLOURS = ["#ffc629", "#d63c34", "#0b7285", "#2b7a3a", "#6741d9", "#b8326a", "#1864ab", "#a34700"];
const point = (turn: number, radius: number) => [Math.sin(turn * 2 * Math.PI) * radius, -Math.cos(turn * 2 * Math.PI) * radius] as const;

export default function SpinTheWheel() {
  const [text, setText] = useStored("wheel", "Pizza\nBiryani\nNoodles\nSalad\nDosa\nBurger");
  const [turn, setTurn] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState("");
  const [remove, setRemove] = useState(false);
  const names = text.split("\n").map((line) => line.trim()).filter(Boolean);

  function spin() {
    const index = randomInt(names.length);
    const inside = (15 + randomInt(70)) / 100;
    const target = 1 - (index + inside) / names.length;
    setWinner("");
    setSpinning(true);
    setTurn((now) => Math.floor(now) + 6 + target);
    setTimeout(() => {
      setSpinning(false);
      setWinner(names[index]);
    }, 4100);
  }
  return (
    <Split>
      <div className="center">
        <div className="wheel">
          <svg viewBox="-105 -105 210 210" style={{ rotate: `${turn}turn` }} role="img" aria-label={`Wheel with ${names.length} choices`}>
            {names.length === 1 && <circle r="100" fill={COLOURS[0]} />}
            {names.map((name, i) => {
              const [x1, y1] = point(i / names.length, 100);
              const [x2, y2] = point((i + 1) / names.length, 100);
              const colour = COLOURS[i % COLOURS.length === 0 && i === names.length - 1 && i ? 2 : i % COLOURS.length];
              return (
                <g key={i}>
                  {names.length > 1 && <path d={`M0 0L${x1} ${y1}A100 100 0 ${names.length < 2 ? 1 : 0} 1 ${x2} ${y2}Z`} fill={colour} />}
                  <text transform={`rotate(${((i + 0.5) / names.length) * 360 - 90}) translate(94 0)`} textAnchor="end" dominantBaseline="middle" fontSize={Math.min(12, 260 / names.length + 2)} fontWeight="600" fill={colour === "#ffc629" ? "#1b1710" : "#fff"}>
                    {name.length > 16 ? `${name.slice(0, 15)}…` : name}
                  </text>
                </g>
              );
            })}
            <circle r="9" fill="#1b1710" />
          </svg>
        </div>
        <p className="big-number" style={{ fontSize: "2.5rem", minHeight: "1.1em" }} aria-live="polite">
          {winner}
        </p>
        <Button variant="primary" className="wide" disabled={spinning || names.length < 2} onClick={spin}>
          Spin
        </Button>
      </div>
      <div className="stack">
        <AreaField label="Choices, one per line" value={text} onChange={setText} readOnly={spinning} />
        <CheckField label="Let me remove the winner after a spin" value={remove} onChange={setRemove} />
        {remove && winner && (
          <Button
            onClick={() => {
              const at = names.indexOf(winner);
              setText(names.filter((_, i) => i !== at).join("\n"));
              setWinner("");
            }}
          >
            Remove {winner}
          </Button>
        )}
      </div>
    </Split>
  );
}
