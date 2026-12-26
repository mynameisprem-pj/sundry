"use client";

import { useState } from "react";
import { color, CopyButton, defaultsOf, flag, OptionsForm, range, Split } from "@/components/kit";
import { hexToRgb } from "@/lib/colour";

const options = {
  x: range("Right", 0, -60, 60, { unit: "px" }),
  y: range("Down", 12, -60, 60, { unit: "px" }),
  blur: range("Blur", 28, 0, 120, { unit: "px" }),
  spread: range("Spread", -4, -40, 40, { unit: "px" }),
  color: color("Colour", "#1b1710"),
  opacity: range("Strength", 25, 0, 100, { unit: "%" }),
  radius: range("Corners", 16, 0, 80, { unit: "px" }),
  inset: flag("Inside the box"),
};

export default function CssShadow() {
  const [v, setValues] = useState(() => defaultsOf(options));
  const { r, g, b } = hexToRgb(v.color);
  const shadow = `${v.inset ? "inset " : ""}${v.x}px ${v.y}px ${v.blur}px ${v.spread}px rgb(${r} ${g} ${b} / ${v.opacity}%)`;
  const css = `border-radius: ${v.radius}px;\nbox-shadow: ${shadow};`;
  return (
    <Split>
      <OptionsForm options={options} values={v} onChange={setValues} />
      <div className="stack">
        <div style={{ display: "grid", placeItems: "center", height: "20rem", background: "#f1efe9" }}>
          <div style={{ width: "10rem", height: "10rem", background: "#fff", borderRadius: v.radius, boxShadow: shadow }} />
        </div>
        <pre className="diff mono">{css}</pre>
        <CopyButton text={css} label="Copy CSS" variant="primary" />
      </div>
    </Split>
  );
}
