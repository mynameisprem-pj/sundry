import {
  CaseSensitive,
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
  {
    slug: "change-case",
    name: "Change case",
    summary: "Fix capitals, or make Title Case and more.",
    icon: CaseSensitive,
    keywords: "uppercase lowercase capital capitalize title sentence camel snake converter",
    accepts: ["text"],
    load: () => import("./change-case"),
  },
];
