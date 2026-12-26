"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num, pick } from "@/components/kit";
import { formatMoney } from "@/lib/format";

export default createCalculator({
  options: {
    mode: pick("I know", "price", { price: "Cost and price", margin: "Cost and margin", markup: "Cost and markup" }),
    cost: num("Cost", 100, { min: 0 }),
    price: num("Selling price", 150, { min: 0, when: (v) => v.mode === "price" }),
    percent: num("Percent", 30, { min: 0, unit: "%", when: (v) => v.mode !== "price" }),
  },
  compute({ mode, cost, price, percent }) {
    if (mode === "margin" && percent >= 100) throw new Error("A margin has to be under 100%.");
    const sell = mode === "price" ? price : mode === "margin" ? cost / (1 - percent / 100) : cost * (1 + percent / 100);
    const profit = sell - cost;
    const share = (whole: number) => (whole ? `${((profit / whole) * 100).toFixed(1)}%` : "–");
    return [
      [profit >= 0 ? "Profit" : "Loss", formatMoney(Math.abs(profit)), "main"],
      ["Selling price", formatMoney(sell)],
      ["Margin (share of price)", share(sell)],
      ["Markup (share of cost)", share(cost)],
    ];
  },
});
