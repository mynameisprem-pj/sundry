"use client";

import { createCalculator } from "@/components/factories/calculator";
import { area } from "@/components/kit";
import { formatNumber } from "@/lib/format";
import { summarise } from "@/lib/statistics";

export default createCalculator({
  options: { numbers: area("Numbers", "12, 15, 11, 15, 20", { hint: "Separate them with commas, spaces or new lines." }) },
  compute({ numbers }) {
    const list = numbers.split(/[\s,;]+/).filter(Boolean).map(Number);
    if (!list.length) throw new Error("Write some numbers first.");
    if (list.some(Number.isNaN)) throw new Error("One of those is not a number.");
    const s = summarise(list);
    return [
      ["Average (mean)", formatNumber(s.mean), "main"],
      ["Middle value (median)", formatNumber(s.median)],
      ["Most common (mode)", s.modes.length ? s.modes.map((n) => formatNumber(n)).join(", ") : "None repeats"],
      ["Total", formatNumber(s.sum)],
      ["Count", list.length],
      ["Smallest", formatNumber(s.min)],
      ["Largest", formatNumber(s.max)],
      ["Range", formatNumber(s.max - s.min)],
      ["Standard deviation (population)", formatNumber(s.deviation)],
      ["Standard deviation (sample)", list.length > 1 ? formatNumber(s.sampleDeviation) : "Needs 2 or more"],
    ];
  },
});
