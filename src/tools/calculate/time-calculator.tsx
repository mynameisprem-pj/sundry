"use client";

import { createCalculator } from "@/components/factories/calculator";
import { area, pick } from "@/components/kit";
import { parseTime, showTime } from "@/lib/time";

export default createCalculator({
  options: {
    mode: pick("I want to", "add", { add: "Add them up", from: "Take from the first" }),
    times: area("Times, one per line", "1:30\n2:45\n0:20", { hint: "Write 1:30, 1:30:15, 1h 30m or 90m." }),
  },
  compute({ mode, times }) {
    const list = times.split("\n").filter((line) => line.trim()).map(parseTime);
    if (!list.length) throw new Error("Write at least one time.");
    const total = mode === "add" ? list.reduce((a, b) => a + b, 0) : list.slice(1).reduce((a, b) => a - b, list[0]);
    return [
      ["Total", showTime(total), "main"],
      ["In hours", (total / 3600).toFixed(2)],
      ["In minutes", (total / 60).toFixed(1)],
    ];
  },
});
