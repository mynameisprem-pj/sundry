import {
  FolderArchive,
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
];
