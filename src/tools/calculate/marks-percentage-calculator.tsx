"use client";

import { createCalculator } from "@/components/factories/calculator";
import { area, num } from "@/components/kit";

export default createCalculator({
  options: {
    marks: area("Marks, one subject per line", "78/100\n85/100\n42/50", { hint: "Write 78/100, or just 78 to use the total below." }),
    total: num("Total for each subject", 100, { min: 1 }),
    goal: num("Pass mark", 33, { min: 0, max: 100, unit: "%" }),
  },
  compute({ marks, total, goal }) {
    const subjects = marks.split("\n").filter((line) => line.trim()).map((line) => {
      const match = /(\d+(?:\.\d+)?)\s*(?:\/\s*(\d+(?:\.\d+)?))?\s*$/.exec(line);
      if (!match) throw new Error(`"${line}" has no marks in it.`);
      return { got: Number(match[1]), of: Number(match[2] ?? total) };
    });
    if (!subjects.length) throw new Error("Write at least one mark.");
    if (subjects.some(({ got, of }) => !of || got > of)) throw new Error("One mark is higher than its total.");
    const got = subjects.reduce((sum, s) => sum + s.got, 0);
    const of = subjects.reduce((sum, s) => sum + s.of, 0);
    const failed = subjects.filter((s) => (s.got / s.of) * 100 < goal).length;
    return [
      ["Overall", `${((got / of) * 100).toFixed(2)}%`, "main"],
      ["Marks", `${got} out of ${of}`],
      ["Subjects", subjects.length],
      ["Below the pass mark", failed || "None"],
    ];
  },
});
