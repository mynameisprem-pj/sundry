"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num, pick } from "@/components/kit";
import { restingCalories } from "@/lib/body";

const round = (value: number) => `${(Math.round(value / 10) * 10).toLocaleString("en-US")} kcal`;

export default createCalculator({
  options: {
    sex: pick("Sex", "female", { female: "Female", male: "Male" }),
    age: num("Age", 30, { min: 18, max: 100, step: 1 }),
    cm: num("Height", 165, { min: 100, max: 250, unit: "cm" }),
    kg: num("Weight", 62, { min: 30, max: 300, unit: "kg" }),
    active: pick("Activity", "1.375", { "1.2": "Mostly sitting", "1.375": "Exercise 1 to 3 days a week", "1.55": "Exercise 3 to 5 days a week", "1.725": "Exercise most days", "1.9": "Very physical work or training" }),
  },
  compute({ sex, age, cm, kg, active }) {
    const rest = restingCalories(sex, kg, cm, age);
    const daily = rest * Number(active);
    return [
      ["To stay the same weight", `${round(daily)} a day`, "main"],
      ["To lose about 0.25 kg a week", round(daily - 275)],
      ["To gain about 0.25 kg a week", round(daily + 275)],
      ["Used at complete rest (BMR)", round(rest)],
    ];
  },
  note: "An average for adults, not medical advice. Talk to a doctor before a big change, or if you are pregnant or unwell.",
});
