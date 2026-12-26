import {
  Combine,
  FileDown,
  FileImage,
  Images,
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
  {
    slug: "images-to-pdf",
    name: "Images to PDF",
    summary: "Turn photos or scans into one PDF.",
    icon: FileImage,
    keywords: "jpg png photo picture convert scan document",
    accepts: ["image"],
    load: () => import("./images-to-pdf"),
  },
  {
    slug: "pdf-to-images",
    name: "PDF to images",
    summary: "Save each page as a JPG or PNG.",
    icon: Images,
    keywords: "jpg png convert picture export pages",
    accepts: ["pdf"],
    load: () => import("./pdf-to-images"),
  },
];
