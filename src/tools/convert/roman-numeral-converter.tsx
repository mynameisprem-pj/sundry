"use client";

import { createCalculator } from "@/components/factories/calculator";
import { str } from "@/components/kit";
import { fromRoman, toRoman } from "@/lib/numbers";

export default createCalculator({
  options: { value: str("Number or Roman numeral", "2026") },
  compute({ value }) {
    const text = value.trim();
    if (!text) throw new Error("Write a number or a Roman numeral.");
    return /^\d+$/.test(text) ? [["Roman numeral", toRoman(Number(text)), "main"]] : [["Number", fromRoman(text), "main"]];
  },
  note: "I is 1, V is 5, X is 10, L is 50, C is 100, D is 500 and M is 1000.",
});
