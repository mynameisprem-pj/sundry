"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num, pick } from "@/components/kit";
import { compound } from "@/lib/finance";
import { formatMoney } from "@/lib/format";

export default createCalculator({
  options: {
    amount: num("Starting amount", 10000, { min: 0 }),
    rate: num("Interest per year", 7, { min: 0, max: 200, unit: "%" }),
    years: num("Years", 5, { min: 0, max: 100 }),
    every: pick("Interest added", "4", { "1": "Yearly", "2": "Half-yearly", "4": "Quarterly", "12": "Monthly", "365": "Daily" }),
  },
  compute({ amount, rate, years, every }) {
    const total = compound(amount, rate, years, Number(every));
    return [
      ["You will have", formatMoney(total), "main"],
      ["Interest earned", formatMoney(total - amount)],
      ["With simple interest", formatMoney(amount * (1 + (rate * years) / 100))],
      ["Time to double", rate ? `${(Math.log(2) / (Number(every) * Math.log(1 + rate / 100 / Number(every)))).toFixed(1)} years` : "Never"],
    ];
  },
  note: "Quarterly matches most Indian fixed deposits.",
});
