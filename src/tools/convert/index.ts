import {
  Banknote,
  Ruler,
} from "lucide-react";
import type { ToolEntry } from "../types";

export const convertTools: ToolEntry[] = [
  {
    slug: "currency-converter",
    name: "Currency converter",
    summary: "Convert money at today's rates.",
    icon: Banknote,
    keywords: "exchange rate dollar rupee euro usd inr money forex",
    network: "Rates come from ExchangeRate-API. Your amounts are not sent.",
    load: () => import("./currency-converter"),
  },
  {
    slug: "length-converter",
    name: "Length converter",
    summary: "Feet, metres, inches, miles and more.",
    icon: Ruler,
    keywords: "height distance cm feet inch metre meter km mile",
    load: () => import("./length-converter"),
  },
];
