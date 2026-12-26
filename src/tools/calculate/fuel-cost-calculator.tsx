"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num, pick } from "@/components/kit";
import { formatMoney } from "@/lib/format";

export default createCalculator({
  options: {
    distance: num("Distance, one way", 240, { min: 0, unit: "km" }),
    trip: pick("Trip", "1", { "1": "One way", "2": "There and back" }),
    economy: num("Mileage", 16, { min: 0.1, unit: "km/L" }),
    price: num("Fuel price", 100, { min: 0, unit: "per L" }),
    people: num("People sharing", 1, { min: 1, step: 1 }),
  },
  compute({ distance, trip, economy, price, people }) {
    const total = distance * Number(trip);
    const litres = total / economy;
    return [
      ["Fuel cost", formatMoney(litres * price), "main"],
      ["Each person", formatMoney((litres * price) / people)],
      ["Fuel needed", `${litres.toFixed(1)} L`],
      ["Cost per km", total ? formatMoney((litres * price) / total) : "–"],
    ];
  },
});
