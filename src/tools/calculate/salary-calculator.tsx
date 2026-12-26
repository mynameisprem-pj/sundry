"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num, pick } from "@/components/kit";
import { formatMoney } from "@/lib/format";

export default createCalculator({
  options: {
    pay: num("Pay", 600000, { min: 0 }),
    per: pick("Per", "year", { hour: "Hour", day: "Day", week: "Week", month: "Month", year: "Year" }),
    hours: num("Hours a day", 8, { min: 0.5, max: 24 }),
    days: num("Days a week", 5, { min: 1, max: 7 }),
  },
  compute({ pay, per, hours, days }) {
    const perYear = { hour: hours * days * 52, day: days * 52, week: 52, month: 12, year: 1 };
    const year = pay * perYear[per];
    return [
      ["A year", formatMoney(year), "main"],
      ["A month", formatMoney(year / 12)],
      ["A week", formatMoney(year / 52)],
      ["A day", formatMoney(year / perYear.day)],
      ["An hour", formatMoney(year / perYear.hour)],
    ];
  },
  note: "Before tax and deductions.",
});
