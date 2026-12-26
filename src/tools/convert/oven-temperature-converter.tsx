"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num, pick } from "@/components/kit";

export default createCalculator({
  options: {
    value: num("Temperature", 180),
    unit: pick("In", "c", { c: "°C", fan: "°C fan", f: "°F", gas: "Gas mark" }),
  },
  compute({ value, unit }) {
    if (unit === "gas" && !(value >= 0.25 && value <= 9)) throw new Error("Gas marks go from ¼ to 9.");
    const celsius = { c: value, fan: value + 20, f: ((value - 32) * 5) / 9, gas: value < 1 ? 110 + (value - 0.25) * 40 : 121 + value * 13.9 }[unit];
    const mark = (celsius - 121) / 13.9;
    const near = (n: number, to: number) => Math.round(n / to) * to;
    return [
      ["Oven", `${near(celsius, 5)} °C / ${near((celsius * 9) / 5 + 32, 5)} °F`, "main"],
      ["Fan oven or air fryer", `${near(celsius - 20, 5)} °C`],
      ["Gas mark", mark < 0.5 ? (celsius < 100 ? "Too low" : "¼ to ½") : mark > 9.6 ? "Too high" : Math.round(mark)],
    ];
  },
  note: "Rounded to the steps an oven dial can show.",
});
