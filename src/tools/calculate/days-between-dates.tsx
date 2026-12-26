"use client";

import { createCalculator } from "@/components/factories/calculator";
import { day, flag } from "@/components/kit";
import { addDays, calendarGap, daysBetween, parseDay, toDay, workdays } from "@/lib/dates";
import { isoDate, plural } from "@/lib/format";

export default createCalculator({
  options: { from: day("From", isoDate()), to: day("To", toDay(addDays(parseDay(isoDate()), 30))), last: flag("Count the last day too") },
  compute({ from, to, last }) {
    let [start, end] = [parseDay(from), parseDay(to)];
    if (start > end) [start, end] = [end, start];
    const until = last ? addDays(end, 1) : end;
    const days = daysBetween(start, until);
    const gap = calendarGap(start, until);
    return [
      ["Between them", plural(days, "day"), "main"],
      ["In calendar terms", `${plural(gap.years, "year")}, ${plural(gap.months, "month")}, ${plural(gap.days, "day")}`],
      ["Weeks", `${Math.floor(days / 7)} weeks, ${plural(days % 7, "day")}`],
      ["Monday to Friday", days ? plural(workdays(start, addDays(until, -1)), "day") : "0 days"],
    ];
  },
});
