import {
  Combine,
  FileDown,
  Split,
} from "lucide-react";
import type { ToolEntry } from "../types";

export const pdfTools: ToolEntry[] = [
  {
    slug: "merge-pdf",
    name: "Merge PDF",
    summary: "Join several PDFs into one, in any order.",
    icon: Combine,
    keywords: "combine join together files documents append",
    accepts: ["pdf"],
    load: () => import("./merge-pdf"),
  },
  {
    slug: "split-pdf",
    name: "Split PDF",
    summary: "Break one PDF into smaller files.",
    icon: Split,
    keywords: "separate divide pages cut",
    accepts: ["pdf"],
    load: () => import("./split-pdf"),
  },
  {
    slug: "compress-pdf",
    name: "Compress PDF",
    summary: "Make a PDF small enough to send.",
    icon: FileDown,
    keywords: "reduce size shrink smaller mb kb email upload",
    accepts: ["pdf"],
    load: () => import("./compress-pdf"),
  },
];
