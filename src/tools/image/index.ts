import {
  Crop,
  Scaling,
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
  {
    slug: "resize-image",
    name: "Resize image",
    summary: "Change the width and height, or scale by percent.",
    icon: Scaling,
    keywords: "photo picture dimensions pixels scale bigger smaller enlarge shrink",
    accepts: ["image"],
    load: () => import("./resize-image"),
  },
];
