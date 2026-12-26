"use client";

import { useState } from "react";
import { color, CopyButton, defaultsOf, flag, OptionsForm, pick, range, Split } from "@/components/kit";

const options = {
  type: pick("Type", "linear", { linear: "Linear", radial: "Radial", conic: "Conic" }),
  angle: range("Angle", 120, 0, 360, { unit: "°", when: (v) => v.type !== "radial" }),
  a: color("First", "#ffc629"),
  b: color("Second", "#d63c34"),
  third: flag("Add a third colour"),
  c: color("Third", "#6741d9", { when: (v) => !!v.third }),
};

export default function CssGradient() {
  const [v, setValues] = useState(() => defaultsOf(options));
  const start = { linear: `${v.angle}deg`, radial: "circle", conic: `from ${v.angle}deg` }[v.type];
  const value = `${v.type}-gradient(${[start, v.a, v.b, ...(v.third ? [v.c] : [])].join(", ")})`;
  return (
    <Split>
      <OptionsForm options={options} values={v} onChange={setValues} />
      <div className="stack">
        <div style={{ height: "18rem", borderRadius: "var(--radius)", background: value }} />
        <p className="diff mono">background: {value};</p>
        <CopyButton text={`background: ${value};`} label="Copy CSS" variant="primary" />
      </div>
    </Split>
  );
}
