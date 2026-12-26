"use client";

import { createCalculator } from "@/components/factories/calculator";
import { day } from "@/components/kit";
import { addMonths, calendarGap, daysBetween, longDate, parseDay } from "@/lib/dates";
import { isoDate, plural } from "@/lib/format";

export default createCalculator({
  options: { born: day("Date of birth", "2000-01-01"), on: day("Age on", isoDate()) },
  compute({ born, on }) {
    const [from, to] = [parseDay(born), parseDay(on)];
    if (from > to) throw new Error("The date of birth is after the other date.");
    const { years, months, days } = calendarGap(from, to);
    const total = daysBetween(from, to);
    const next = addMonths(from, (years + 1) * 12);
    return [
      ["Age", `${years} years`, "main"],
      ["Exactly", `${plural(years, "year")}, ${plural(months, "month")}, ${plural(days, "day")}`],
      ["Next birthday", `in ${plural(daysBetween(to, next), "day")}`],
      ["Falls on", longDate(next)],
      ["Born on", longDate(from)],
      ["Days lived", total.toLocaleString("en-US")],
      ["Weeks lived", Math.floor(total / 7).toLocaleString("en-US")],
    ];
  },
});
