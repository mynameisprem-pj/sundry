import {
  FolderArchive,
  FolderOpen,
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
];
