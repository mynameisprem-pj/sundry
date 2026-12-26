"use client";

import { useState } from "react";
import { color, defaultsOf, ErrorNote, num, OptionsForm, Outputs, Split, str, useJob } from "@/components/kit";
import { makeCanvas, toBlob } from "@/lib/image";

const options = {
  width: num("Width", 1200, { min: 1, max: 8000, unit: "px" }),
  height: num("Height", 630, { min: 1, max: 8000, unit: "px" }),
  background: color("Background", "#dedbd2"),
  ink: color("Text colour", "#1b1710"),
  text: str("Text", "", { placeholder: "Shows the size if empty" }),
};

export default function PlaceholderImage() {
  const [values, setValues] = useState(() => defaultsOf(options));
  const { data, error } = useJob(
    async () => {
      const { width, height } = values;
      if (!(width >= 1 && height >= 1 && width <= 8000 && height <= 8000)) throw new Error("Use a size from 1 to 8000 pixels.");
      const { canvas, context } = makeCanvas(width, height);
      context.fillStyle = values.background;
      context.fillRect(0, 0, width, height);
      const label = values.text || `${width} × ${height}`;
      context.font = "600 100px system-ui, sans-serif";
      const size = Math.min((width * 0.7) / (context.measureText(label).width / 100), height * 0.3);
      context.font = `600 ${size}px system-ui, sans-serif`;
      context.fillStyle = values.ink;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(label, width / 2, height / 2);
      return [{ name: `placeholder-${width}x${height}.png`, blob: await toBlob(canvas) }];
    },
    [values],
    100,
  );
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
