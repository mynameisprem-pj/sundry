"use client";

import { createCalculator } from "@/components/factories/calculator";
import { day, num, pick } from "@/components/kit";
import { addDays, addMonths, isoWeek, longDate, parseDay, toDay } from "@/lib/dates";
import { isoDate } from "@/lib/format";

export default createCalculator({
  options: {
    from: day("Start from", isoDate()),
    way: pick("Direction", "1", { "1": "After", "-1": "Before" }),
    amount: num("How many", 90, { min: 0, max: 100000, step: 1 }),
    unit: pick("Of", "days", { days: "Days", weeks: "Weeks", months: "Months", years: "Years", work: "Working days" }),
  },
  compute({ from, way, amount, unit }) {
    const start = parseDay(from);
    const step = Number(way);
    let result = start;
    if (unit === "months" || unit === "years") result = addMonths(start, Math.round(amount) * step * (unit === "years" ? 12 : 1));
    else if (unit === "work") {
      for (let left = Math.round(amount); left > 0; ) {
        result = addDays(result, step);
        if (result.getUTCDay() % 6 !== 0) left--;
      }
    } else result = addDays(start, Math.round(amount) * step * (unit === "weeks" ? 7 : 1));
    return [
      ["The date is", longDate(result), "main"],
      ["Short form", toDay(result)],
      ["Week of the year", isoWeek(result)],
    ];
  },
  note: "Working days skip Saturdays and Sundays, but not public holidays.",
});
