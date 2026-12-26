"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num } from "@/components/kit";
import { formatMoney } from "@/lib/format";

export default createCalculator({
  options: {
    bill: num("Bill", 2400, { min: 0 }),
    tip: num("Tip", 10, { min: 0, unit: "%" }),
    people: num("People", 4, { min: 1, step: 1 }),
  },
  compute({ bill, tip, people }) {
    const total = bill * (1 + tip / 100);
    return [
      ["Each person pays", formatMoney(total / people), "main"],
      ["Tip", formatMoney((bill * tip) / 100)],
      ["Total", formatMoney(total)],
      ["Tip each", formatMoney((bill * tip) / 100 / people)],
    ];
  },
});
