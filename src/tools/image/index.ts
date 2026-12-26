import {
  Crop,
  Gauge,
  RefreshCcw,
  Scaling,
  Shrink,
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
  {
    slug: "compress-image",
    name: "Compress image",
    summary: "Make pictures smaller to send or upload.",
    icon: Shrink,
    keywords: "photo picture reduce size kb mb optimize shrink jpg jpeg whatsapp email",
    accepts: ["image"],
    load: () => import("./compress-image"),
  },
  {
    slug: "image-to-kb",
    name: "Fit image to a KB limit",
    summary: "Get a photo under 20, 50 or 100 KB for a form.",
    icon: Gauge,
    keywords: "photo reduce size exact 20kb 50kb 100kb form exam upload limit signature",
    accepts: ["image"],
    load: () => import("./image-to-kb"),
  },
  {
    slug: "convert-image",
    name: "Convert image",
    summary: "Switch between JPG, PNG and WebP.",
    icon: RefreshCcw,
    keywords: "photo picture format jpg jpeg png webp change bmp gif avif",
    accepts: ["image"],
    load: () => import("./convert-image"),
  },
];
