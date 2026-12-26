"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num } from "@/components/kit";
import { formatMoney } from "@/lib/format";

const each = (value: number) => value.toLocaleString(undefined, { maximumSignificantDigits: 4 });

export default createCalculator({
  options: {
    priceA: num("Pack A price", 120, { min: 0 }),
    sizeA: num("Pack A size", 500, { min: 0.0001 }),
    priceB: num("Pack B price", 210, { min: 0 }),
    sizeB: num("Pack B size", 1000, { min: 0.0001, hint: "Use the same unit for both, such as grams." }),
  },
  compute({ priceA, sizeA, priceB, sizeB }) {
    const [a, b] = [priceA / sizeA, priceB / sizeB];
    const cheaper = Math.abs(a - b) < 1e-9 ? "Same value" : a < b ? "Pack A" : "Pack B";
    return [
      ["Better value", cheaper, "main"],
      ["Cheaper by", `${((1 - Math.min(a, b) / Math.max(a, b)) * 100 || 0).toFixed(1)}%`],
      ["Pack A, per unit", each(a)],
      ["Pack B, per unit", each(b)],
      ["Pack A at the size of B", formatMoney(a * sizeB)],
    ];
  },
});
