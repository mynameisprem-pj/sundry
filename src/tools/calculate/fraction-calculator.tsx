"use client";

import { createCalculator } from "@/components/factories/calculator";
import { pick, str } from "@/components/kit";
import { addFractions, divideFractions, multiplyFractions, parseFraction, showFraction, toDecimal } from "@/lib/fraction";

export default createCalculator({
  options: {
    a: str("First", "1 1/2", { hint: "Write 3/4, 1 1/2 or 0.75." }),
    how: pick("Do this", "add", { add: "+", less: "−", times: "×", by: "÷" }),
    b: str("Second", "2/3"),
  },
  compute({ a, how, b }) {
    const [x, y] = [parseFraction(a), parseFraction(b)];
    const result = how === "add" ? addFractions(x, y) : how === "less" ? addFractions(x, { top: -y.top, bottom: y.bottom }) : how === "times" ? multiplyFractions(x, y) : divideFractions(x, y);
    return [
      ["Answer", showFraction(result, true), "main"],
      ["As one fraction", showFraction(result)],
      ["As a decimal", String(Number(toDecimal(result).toFixed(8)))],
      ["As a percentage", `${Number((toDecimal(result) * 100).toFixed(4))}%`],
    ];
  },
});
