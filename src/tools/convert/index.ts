import {
  Banknote,
  Beaker,
  LandPlot,
  Ruler,
  Thermometer,
  Weight,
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
  {
    slug: "weight-converter",
    name: "Weight converter",
    summary: "Kilos, pounds, ounces, tola and more.",
    icon: Weight,
    keywords: "mass kg lb pound gram ounce stone tola",
    load: () => import("./weight-converter"),
  },
  {
    slug: "temperature-converter",
    name: "Temperature converter",
    summary: "Celsius, Fahrenheit and Kelvin.",
    icon: Thermometer,
    keywords: "celsius fahrenheit kelvin fever heat",
    load: () => import("./temperature-converter"),
  },
  {
    slug: "area-converter",
    name: "Area converter",
    summary: "Square feet, acres, hectares and gaj.",
    icon: LandPlot,
    keywords: "land plot square feet metre acre hectare gaj sqft",
    load: () => import("./area-converter"),
  },
  {
    slug: "volume-converter",
    name: "Volume converter",
    summary: "Litres, gallons, cups and more.",
    icon: Beaker,
    keywords: "litre liter gallon cup ml ounce capacity",
    load: () => import("./volume-converter"),
  },
];
