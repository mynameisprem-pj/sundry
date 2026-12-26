import {
  LetterText,
} from "lucide-react";
import type { ToolEntry } from "../types";

export const textTools: ToolEntry[] = [
  {
    slug: "word-counter",
    name: "Word counter",
    summary: "Count words, characters and reading time.",
    icon: LetterText,
    keywords: "character count letters essay length sentences paragraphs",
    accepts: ["text"],
    load: () => import("./word-counter"),
  },
];
