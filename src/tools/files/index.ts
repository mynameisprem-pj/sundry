import {
  FileText,
  FolderArchive,
  FolderOpen,
  Sheet,
  Table,
} from "lucide-react";
import type { ToolEntry } from "../types";

export const filesTools: ToolEntry[] = [
  {
    slug: "zip-files",
    name: "Zip files",
    summary: "Pack several files into one.",
    icon: FolderArchive,
    keywords: "compress archive bundle folder zip create",
    accepts: ["any"],
    load: () => import("./zip-files"),
  },
  {
    slug: "unzip-files",
    name: "Unzip files",
    summary: "Open a ZIP and take out what you need.",
    icon: FolderOpen,
    keywords: "extract open archive rar unpack",
    accepts: ["zip"],
    load: () => import("./unzip-files"),
  },
  {
    slug: "excel-viewer",
    name: "Excel viewer",
    summary: "Open, sort and filter a spreadsheet.",
    icon: Sheet,
    keywords: "xlsx spreadsheet open view read sheet",
    accepts: ["xlsx"],
    load: () => import("./excel-viewer"),
  },
  {
    slug: "csv-viewer",
    name: "CSV viewer",
    summary: "Read a CSV as a tidy table.",
    icon: Table,
    keywords: "spreadsheet open view table data sort filter",
    accepts: ["csv"],
    load: () => import("./csv-viewer"),
  },
  {
    slug: "word-viewer",
    name: "Word viewer",
    summary: "Read a DOCX, then print or save as PDF.",
    icon: FileText,
    keywords: "docx doc document open convert word to pdf text html",
    accepts: ["docx"],
    load: () => import("./word-viewer"),
  },
];
