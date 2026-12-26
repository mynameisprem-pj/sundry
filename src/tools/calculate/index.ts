import {
  Calculator,
  Percent,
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
];
