import {
  Crop,
} from "lucide-react";
import type { ToolEntry } from "../types";

export const imageTools: ToolEntry[] = [
  {
    slug: "crop-image",
    name: "Crop image",
    summary: "Cut a picture to the part or shape you want.",
    icon: Crop,
    keywords: "photo picture trim cut square aspect ratio instagram",
    accepts: ["image"],
    load: () => import("./crop-image"),
  },
];
