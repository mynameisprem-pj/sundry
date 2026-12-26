"use client";

import { createCalculator } from "@/components/factories/calculator";
import { clock, num } from "@/components/kit";
import { formatMoney } from "@/lib/format";
import { parseTime, showTime } from "@/lib/time";

export default createCalculator({
  options: {
    start: clock("Start", "09:30"),
    end: clock("Finish", "18:00"),
    rest: num("Break", 45, { min: 0, unit: "min" }),
    days: num("Days like this", 5, { min: 1, step: 1 }),
    rate: num("Pay per hour", 0, { min: 0 }),
  },
  compute({ start, end, rest, days, rate }) {
    let worked = parseTime(end) - parseTime(start);
    if (worked < 0) worked += 86400;
    worked -= rest * 60;
    if (worked < 0) throw new Error("The break is longer than the shift.");
    const total = worked * days;
    return [
      ["Hours worked", showTime(total), "main"],
      ["Each day", showTime(worked)],
      ["As a decimal", (total / 3600).toFixed(2)],
      ...(rate ? ([["Pay", formatMoney((total / 3600) * rate)]] as [string, string][]) : []),
    ];
  },
  note: "A finish earlier than the start counts as the next day.",
});
