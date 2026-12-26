"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num } from "@/components/kit";
import { formatMoney } from "@/lib/format";

export default createCalculator({
  options: {
    price: num("Price", 1999, { min: 0 }),
    off: num("Discount", 30, { min: 0, max: 100, unit: "%" }),
    extra: num("Extra discount", 0, { min: 0, max: 100, unit: "%", hint: "Taken off after the first one, such as a coupon." }),
    tax: num("Tax", 0, { min: 0, unit: "%" }),
  },
  compute({ price, off, extra, tax }) {
    const reduced = price * (1 - off / 100) * (1 - extra / 100);
    return [
      ["You pay", formatMoney(reduced * (1 + tax / 100)), "main"],
      ["You save", formatMoney(price - reduced)],
      ["Real discount", `${formatMoney(price ? (1 - reduced / price) * 100 : 0)}%`],
      ["Tax", formatMoney((reduced * tax) / 100)],
    ];
  },
});
