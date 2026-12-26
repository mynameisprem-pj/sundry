"use client";

import { createCalculator } from "@/components/factories/calculator";
import { flag, pick, str } from "@/components/kit";
import { inWords } from "@/lib/numbers";

export default createCalculator({
  options: {
    value: str("Number", "125000.50"),
    system: pick("Counting", "indian", { indian: "Lakh, crore", international: "Million" }),
    money: flag("Write it for a cheque", true),
    currency: pick("Currency", "rupees", { rupees: "Rupees", dollars: "Dollars", pounds: "Pounds", euros: "Euros" }, { when: (v) => !!v.money }),
  },
  compute({ value, system, money, currency }) {
    const match = /^(-)?(\d{1,15})(?:\.(\d+))?$/.exec(value.replace(/[,\s]/g, ""));
    if (!match) throw new Error("Write a number of up to 15 digits.");
    const [, minus = "", whole, part = ""] = match;
    const capital = (text: string) => text[0].toUpperCase() + text.slice(1);
    const words = inWords(BigInt(minus + whole), system);
    if (!money) {
      const digits = part.replace(/0+$/, "");
      return [["In words", capital(words + (digits ? ` point ${[...digits].map((d) => inWords(BigInt(d), system)).join(" ")}` : "")), "main"]];
    }
    const small = { rupees: "paise", dollars: "cents", pounds: "pence", euros: "cents" }[currency];
    const cents = BigInt(part.padEnd(2, "0").slice(0, 2));
    return [
      ["In words", `${capital(currency)} ${words}${cents ? ` and ${inWords(cents, system)} ${small}` : ""} only`, "main"],
      ["In figures", Number(whole).toLocaleString(system === "indian" ? "en-IN" : "en-US")],
    ];
  },
});
