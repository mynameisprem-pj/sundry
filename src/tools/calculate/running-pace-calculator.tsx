"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num, str } from "@/components/kit";
import { parseTime, showTime } from "@/lib/time";

const pace = (seconds: number) => `${Math.floor(Math.round(seconds) / 60)}:${String(Math.round(seconds) % 60).padStart(2, "0")}`;

export default createCalculator({
  options: { distance: num("Distance", 5, { min: 0.01, unit: "km" }), time: str("Time", "0:27:30", { hint: "Hours, minutes and seconds, or 27m 30s." }) },
  compute({ distance, time }) {
    const seconds = parseTime(time);
    if (!seconds) throw new Error("Enter a time above zero.");
    // Riegel's formula allows for slowing down over longer distances.
    const predict = (km: number) => showTime(seconds * (km / distance) ** 1.06);
    return [
      ["Pace", `${pace(seconds / distance)} per km`, "main"],
      ["Per mile", pace((seconds / distance) * 1.609344)],
      ["Speed", `${((distance / seconds) * 3600).toFixed(1)} km/h`],
      ["You could run 10 km in", predict(10)],
      ["A half marathon in", predict(21.0975)],
      ["A marathon in", predict(42.195)],
    ];
  },
});
