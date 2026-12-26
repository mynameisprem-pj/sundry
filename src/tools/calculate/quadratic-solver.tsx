"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num } from "@/components/kit";
import { formatNumber } from "@/lib/format";

export default createCalculator({
  options: { a: num("a", 1), b: num("b", -3), c: num("c", 2) },
  compute({ a, b, c }) {
    if (!a) {
      if (!b) throw new Error("Give a or b a value other than zero.");
      return [["x", formatNumber(-c / b), "main"]];
    }
    const d = b * b - 4 * a * c;
    const middle = -b / (2 * a);
    const root = Math.sqrt(Math.abs(d)) / Math.abs(2 * a);
    const f = (n: number) => formatNumber(n);
    return [
      ["x", d > 0 ? `${f(middle - root)} or ${f(middle + root)}` : d === 0 ? f(middle) : `${f(middle)} ± ${f(root)}i`, "main"],
      ["Kind of answer", d > 0 ? "Two real answers" : d === 0 ? "One real answer" : "Two complex answers"],
      ["Discriminant", f(d)],
      ["Turning point", `(${f(middle)}, ${f(c - (b * b) / (4 * a))})`],
    ];
  },
  note: "Solves ax² + bx + c = 0.",
});
