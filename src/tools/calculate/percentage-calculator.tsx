"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num, pick } from "@/components/kit";
import { formatNumber } from "@/lib/format";

export default createCalculator({
  options: {
    ask: pick("What do you want to know", "of", { of: "What is X% of Y?", is: "X is what % of Y?", change: "Change from X to Y", add: "Add X% to Y", less: "Take X% off Y", whole: "X is Y% of what?" }),
    x: num("X", 15),
    y: num("Y", 200),
  },
  compute({ ask, x, y }) {
    const divide = (a: number, b: number) => {
      if (!b) throw new Error("That needs a number other than zero.");
      return a / b;
    };
    if (ask === "of") return [[`${x}% of ${y}`, formatNumber((x * y) / 100), "main"]];
    if (ask === "is") return [[`${x} out of ${y}`, `${formatNumber(divide(x, y) * 100)}%`, "main"]];
    if (ask === "whole") return [[`${x} is ${y}% of`, formatNumber(divide(x, y) * 100), "main"]];
    if (ask === "change") {
      const change = divide(y - x, Math.abs(x)) * 100;
      return [
        [change >= 0 ? "Increase" : "Decrease", `${formatNumber(Math.abs(change))}%`, "main"],
        ["Difference", formatNumber(y - x)],
      ];
    }
    const part = (x * y) / 100;
    return [
      [ask === "add" ? `${y} plus ${x}%` : `${y} less ${x}%`, formatNumber(ask === "add" ? y + part : y - part), "main"],
      [`${x}% is`, formatNumber(part)],
    ];
  },
});
