import {
  Cake,
  Calculator,
  Landmark,
  Percent,
  ReceiptIndianRupee,
  Tag,
  Users,
} from "lucide-react";
import type { ToolEntry } from "../types";

export const calculateTools: ToolEntry[] = [
  {
    slug: "calculator",
    name: "Calculator",
    summary: "Everyday and scientific sums.",
    icon: Calculator,
    keywords: "scientific math maths sum add subtract multiply divide sin cos",
    load: () => import("./calculator"),
  },
  {
    slug: "percentage-calculator",
    name: "Percentage calculator",
    summary: "Find a percent, a share or a change.",
    icon: Percent,
    keywords: "percent increase decrease change of",
    load: () => import("./percentage-calculator"),
  },
  {
    slug: "emi-calculator",
    name: "Loan and EMI calculator",
    summary: "Monthly payment, interest and a yearly plan.",
    icon: Landmark,
    keywords: "home car personal loan mortgage interest payment amortization emi",
    load: () => import("./emi-calculator"),
  },
  {
    slug: "age-calculator",
    name: "Age calculator",
    summary: "Exact age and the next birthday.",
    icon: Cake,
    keywords: "birthday date of birth years old dob",
    load: () => import("./age-calculator"),
  },
  {
    slug: "gst-calculator",
    name: "GST and VAT calculator",
    summary: "Add tax or take it out of a price.",
    icon: ReceiptIndianRupee,
    keywords: "tax gst vat india cgst sgst inclusive exclusive",
    load: () => import("./gst-calculator"),
  },
  {
    slug: "discount-calculator",
    name: "Discount calculator",
    summary: "See the sale price and what you save.",
    icon: Tag,
    keywords: "sale offer price off percent shopping coupon",
    load: () => import("./discount-calculator"),
  },
  {
    slug: "split-bill",
    name: "Split a bill",
    summary: "Share a bill and tip between friends.",
    icon: Users,
    keywords: "tip restaurant share divide friends dinner",
    load: () => import("./split-bill"),
  },
];
