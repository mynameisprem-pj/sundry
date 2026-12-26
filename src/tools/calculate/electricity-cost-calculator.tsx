"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num } from "@/components/kit";
import { formatMoney } from "@/lib/format";

export default createCalculator({
  options: {
    watts: num("Power", 1500, { min: 0, unit: "W", hint: "Printed on the appliance. An AC uses about 1500, a fan 70, an LED bulb 9." }),
    count: num("How many", 1, { min: 1, step: 1 }),
    hours: num("Hours a day", 6, { min: 0, max: 24 }),
    days: num("Days a month", 30, { min: 0, max: 31 }),
    price: num("Price per unit (kWh)", 8, { min: 0 }),
  },
  compute({ watts, count, hours, days, price }) {
    const units = (watts * count * hours * days) / 1000;
    return [
      ["Cost a month", formatMoney(units * price), "main"],
      ["Units a month", `${units.toFixed(1)} kWh`],
      ["Cost a day", formatMoney(((watts * count * hours) / 1000) * price)],
      ["Cost a year", formatMoney(units * price * 12)],
    ];
  },
});
