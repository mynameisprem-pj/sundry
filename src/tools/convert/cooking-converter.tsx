"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num, pick } from "@/components/kit";
import { formatNumber } from "@/lib/format";

/** Grams in one US cup, level and unpacked. */
const foods = {
  flour: ["Plain flour or maida", 120],
  atta: ["Whole wheat flour or atta", 120],
  sugar: ["White sugar", 200],
  brown: ["Brown sugar, packed", 215],
  icing: ["Icing sugar", 120],
  butter: ["Butter", 227],
  oil: ["Oil", 218],
  milk: ["Milk", 244],
  water: ["Water", 237],
  rice: ["Uncooked rice", 185],
  oats: ["Rolled oats", 90],
  honey: ["Honey", 340],
  cocoa: ["Cocoa powder", 85],
  salt: ["Table salt", 290],
} as const;
const ml = { cup: 236.588, tbsp: 14.787, tsp: 4.929, ml: 1 };

export default createCalculator({
  options: {
    food: pick("Ingredient", "flour", Object.fromEntries(Object.entries(foods).map(([key, [name]]) => [key, name])) as Record<keyof typeof foods, string>),
    amount: num("Amount", 1, { min: 0 }),
    unit: pick("Measured in", "cup", { cup: "Cups", tbsp: "Tbsp", tsp: "Tsp", ml: "ml", g: "Grams", oz: "Ounces" }),
  },
  compute({ food, amount, unit }) {
    const perMl = foods[food][1] / ml.cup;
    const grams = unit === "g" ? amount : unit === "oz" ? amount * 28.3495 : amount * ml[unit] * perMl;
    const volume = grams / perMl;
    const byWeight = unit === "g" || unit === "oz";
    const f = (n: number) => formatNumber(n, 2);
    return [
      byWeight ? ["Cups", f(volume / ml.cup), "main"] : ["Weight", `${f(grams)} g`, "main"],
      ["Grams", f(grams)],
      ["Ounces", f(grams / 28.3495)],
      ["Cups", f(volume / ml.cup)],
      ["Tablespoons", f(volume / ml.tbsp)],
      ["Teaspoons", f(volume / ml.tsp)],
      ["Millilitres", f(volume)],
    ].filter((row, i) => !byWeight || i !== 3) as never;
  },
  note: "Uses US cups of 237 ml. How tightly you pack a cup changes the weight a little.",
});
