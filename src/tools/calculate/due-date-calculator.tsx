"use client";

import { createCalculator } from "@/components/factories/calculator";
import { day, num } from "@/components/kit";
import { addDays, daysBetween, longDate, parseDay, toDay } from "@/lib/dates";
import { isoDate } from "@/lib/format";

export default createCalculator({
  options: {
    period: day("First day of last period", toDay(addDays(parseDay(isoDate()), -56))),
    cycle: num("Cycle length", 28, { min: 20, max: 45, step: 1, unit: "days" }),
  },
  compute({ period, cycle }) {
    const start = addDays(parseDay(period), cycle - 28);
    const due = addDays(start, 280);
    const along = daysBetween(start, parseDay(isoDate()));
    return [
      ["Estimated due date", longDate(due), "main"],
      ["Today", along < 0 || along > 300 ? "Outside this pregnancy" : `${Math.floor(along / 7)} weeks, ${along % 7} days`],
      ["Second trimester starts", longDate(addDays(start, 98))],
      ["Third trimester starts", longDate(addDays(start, 196))],
    ];
  },
  note: "Only about 1 in 20 babies arrive on the exact day. A scan gives a better date.",
});
