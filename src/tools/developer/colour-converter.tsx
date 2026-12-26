"use client";

import { useState } from "react";
import { CopyButton, ErrorNote, Results, Split, TextField } from "@/components/kit";
import { hexToRgb, hslToRgb, rgbToCmyk, rgbToHex, rgbToHsl, type Rgb } from "@/lib/colour";

function read(text: string): Rgb {
  const numbers = (text.match(/-?[\d.]+/g) ?? []).map(Number);
  if (/^rgb/i.test(text.trim()) && numbers.length >= 3) return { r: numbers[0], g: numbers[1], b: numbers[2] };
  if (/^hsl/i.test(text.trim()) && numbers.length >= 3) return hslToRgb(((numbers[0] % 360) + 360) % 360, numbers[1], numbers[2]);
  return hexToRgb(text);
}

export default function ColourConverter() {
  const [text, setText] = useState("#ffc629");
  let rgb: Rgb | null = null;
  try {
    rgb = read(text);
  } catch {
    // Explained below.
  }
  const hex = rgb ? rgbToHex(rgb) : "#000000";
  const hsl = rgb && rgbToHsl(rgb.r, rgb.g, rgb.b);
  const cmyk = rgb && rgbToCmyk(rgb);
  return (
    <Split>
      <div className="stack">
        <TextField label="Colour" value={text} onChange={setText} className="mono" hint="Write #ffc629, rgb(255 198 41) or hsl(44 100% 58%)" />
        <TextField label="Or pick one" type="color" value={hex} onChange={setText} />
        {rgb && (
          <div className="swatches">
            {[90, 75, 60, 45, 30, 15].map((light) => {
              const shade = rgbToHex(hslToRgb(hsl!.h, hsl!.s, light));
              return (
                <button key={light} type="button" style={{ background: shade, color: light > 50 ? "#000" : "#fff" }} onClick={() => setText(shade)}>
                  {shade}
                </button>
              );
            })}
          </div>
        )}
      </div>
      {rgb && hsl && cmyk ? (
        <div className="stack">
          <div style={{ height: "8rem", borderRadius: "var(--radius)", background: hex }} />
          <Results
            rows={[
              ["HEX", hex],
              ["RGB", `rgb(${Math.round(rgb.r)} ${Math.round(rgb.g)} ${Math.round(rgb.b)})`],
              ["HSL", `hsl(${hsl.h} ${hsl.s}% ${hsl.l}%)`],
              ["CMYK", `${cmyk.c}% ${cmyk.m}% ${cmyk.y}% ${cmyk.k}%`],
            ]}
          />
          <CopyButton text={hex} label="Copy HEX" />
        </div>
      ) : (
        <ErrorNote>That is not a colour I can read.</ErrorNote>
      )}
    </Split>
  );
}
