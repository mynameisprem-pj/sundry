"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num } from "@/components/kit";
import { futureOfDeposits } from "@/lib/finance";
import { formatMoney } from "@/lib/format";

export default createCalculator({
  options: {
    goal: num("I need", 100000, { min: 0 }),
    have: num("I already have", 0, { min: 0 }),
    months: num("In how many months", 12, { min: 1, max: 720, step: 1 }),
    rate: num("Interest per year", 4, { min: 0, max: 50, unit: "%" }),
  },
  compute({ goal, have, months, rate }) {
    const left = goal - have * (1 + rate / 1200) ** months;
    if (left <= 0) return [["Save each month", "Nothing more", "main"]];
    const monthly = left / futureOfDeposits(1, rate, months);
    return [
      ["Save each month", formatMoney(monthly), "main"],
      ["Each week", formatMoney((monthly * 12) / 52)],
      ["Each day", formatMoney((monthly * 12) / 365)],
      ["Interest helps with", formatMoney(goal - have - monthly * months)],
    ];
  },
});
