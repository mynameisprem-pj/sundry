import {
  Calculator,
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
];
