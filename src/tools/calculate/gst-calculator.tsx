"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num, pick } from "@/components/kit";
import { formatMoney } from "@/lib/format";

export default createCalculator({
  options: {
    amount: num("Amount", 1000, { min: 0 }),
    mode: pick("Tax is", "add", { add: "Not included yet", remove: "Already included" }),
    preset: pick("Rate", "18", { "5": "5%", "12": "12%", "18": "18%", "28": "28%", "40": "40%", "20": "20% (UK VAT)", other: "Another rate" }),
    rate: num("Your rate", 10, { min: 0, unit: "%", when: (v) => v.preset === "other" }),
  },
  compute({ amount, mode, preset, rate }) {
    const percent = preset === "other" ? rate : Number(preset);
    const net = mode === "add" ? amount : amount / (1 + percent / 100);
    const tax = (net * percent) / 100;
    return [
      mode === "add" ? ["Total with tax", formatMoney(net + tax), "main"] : ["Price before tax", formatMoney(net), "main"],
      ["Tax", formatMoney(tax)],
      ["Half each (CGST and SGST)", `${formatMoney(tax / 2)} + ${formatMoney(tax / 2)}`],
      ["Before tax", formatMoney(net)],
      ["After tax", formatMoney(net + tax)],
    ];
  },
  note: "Rates change. Check the current rate for your item before you file or bill.",
});
