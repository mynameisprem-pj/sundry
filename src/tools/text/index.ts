import {
  BrushCleaning,
  CaseSensitive,
  Diff,
  LetterText,
  NotebookPen,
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
  {
    slug: "notepad",
    name: "Notepad",
    summary: "Write notes that save themselves.",
    icon: NotebookPen,
    keywords: "notes write memo editor online scratchpad",
    accepts: ["text"],
    load: () => import("./notepad"),
  },
  {
    slug: "clean-up-text",
    name: "Clean up text",
    summary: "Fix extra spaces, broken lines and odd symbols.",
    icon: BrushCleaning,
    keywords: "remove spaces line breaks formatting pdf copy plain strip emoji html tags",
    accepts: ["text"],
    load: () => import("./clean-up-text"),
  },
  {
    slug: "compare-text",
    name: "Compare text",
    summary: "See what changed between two versions.",
    icon: Diff,
    keywords: "difference diff checker changes compare",
    accepts: ["text"],
    load: () => import("./compare-text"),
  },
];
