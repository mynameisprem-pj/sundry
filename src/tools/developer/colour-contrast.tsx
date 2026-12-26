"use client";

import { createCalculator } from "@/components/factories/calculator";
import { color } from "@/components/kit";
import { contrast, hexToRgb } from "@/lib/colour";

const verdict = (pass: boolean) => (pass ? "Pass" : "Fail");

export default createCalculator({
  options: { text: color("Text", "#655f52"), ground: color("Background", "#ffffff") },
  compute({ text, ground }) {
    const ratio = contrast(hexToRgb(text), hexToRgb(ground));
    return [
      [ratio >= 7 ? "Excellent" : ratio >= 4.5 ? "Good for all text" : ratio >= 3 ? "Only for large text" : "Too hard to read", `${(Math.floor(ratio * 100) / 100).toFixed(2)} : 1`, "main"],
      ["Sample", <span key="sample" style={{ color: text, background: ground, padding: "0.4rem 0.8rem" }}>The quick brown fox</span>],
      ["Normal text, AA (4.5)", verdict(ratio >= 4.5)],
      ["Large text and icons, AA (3)", verdict(ratio >= 3)],
      ["Normal text, AAA (7)", verdict(ratio >= 7)],
    ];
  },
  note: "Ratios follow the WCAG accessibility guidelines.",
});
