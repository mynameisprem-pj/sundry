"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num } from "@/components/kit";
import { futureOfDeposits } from "@/lib/finance";
import { formatMoney } from "@/lib/format";

export default createCalculator({
  options: {
    monthly: num("Invest each month", 5000, { min: 0 }),
    start: num("Already invested", 0, { min: 0 }),
    rate: num("Expected return per year", 12, { min: 0, max: 60, unit: "%" }),
    years: num("Years", 15, { min: 0.1, max: 60 }),
    step: num("Raise it each year by", 0, { min: 0, max: 100, unit: "%" }),
  },
  compute({ monthly, start, rate, years, step }) {
    const months = Math.round(years * 12);
    let value = start * (1 + rate / 1200) ** months;
    let paid = start;
    for (let year = 0; year * 12 < months; year++) {
      const span = Math.min(12, months - year * 12);
      const deposit = monthly * (1 + step / 100) ** year;
      value += futureOfDeposits(deposit, rate, span) * (1 + rate / 1200) ** (months - year * 12 - span);
      paid += deposit * span;
    }
    return [
      ["Could grow to", formatMoney(value), "main"],
      ["You put in", formatMoney(paid)],
      ["Growth", formatMoney(value - paid)],
    ];
  },
  note: "Real returns go up and down and are never guaranteed. This is an estimate, not financial advice.",
});
