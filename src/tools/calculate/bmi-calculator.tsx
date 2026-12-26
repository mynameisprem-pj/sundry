"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num, pick } from "@/components/kit";
import { bodySize, type BodyInput } from "@/lib/body";

export default createCalculator({
  options: {
    units: pick("Units", "metric", { metric: "cm and kg", imperial: "ft and lb" }),
    cm: num("Height", 170, { min: 50, max: 272, unit: "cm", when: (v) => v.units === "metric" }),
    kg: num("Weight", 65, { min: 10, max: 635, unit: "kg", when: (v) => v.units === "metric" }),
    ft: num("Height, feet", 5, { min: 1, max: 8, unit: "ft", when: (v) => v.units === "imperial" }),
    inch: num("and inches", 7, { min: 0, max: 11.9, unit: "in", when: (v) => v.units === "imperial" }),
    lb: num("Weight", 145, { min: 20, max: 1400, unit: "lb", when: (v) => v.units === "imperial" }),
  },
  compute(v) {
    const { metres, kilos } = bodySize(v as BodyInput);
    const bmi = kilos / metres ** 2;
    const label = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Healthy range" : bmi < 30 ? "Overweight" : "Obese range";
    const show = (kg: number) => (v.units === "metric" ? `${kg.toFixed(1)} kg` : `${(kg / 0.45359237).toFixed(0)} lb`);
    return [
      [label, bmi.toFixed(1), "main"],
      ["Healthy weight for this height", `${show(18.5 * metres ** 2)} to ${show(24.9 * metres ** 2)}`],
    ];
  },
  note: "For adults, using World Health Organization ranges. Risk can start at 23 for people of South Asian background. BMI does not measure muscle, so treat it as a rough guide.",
});
