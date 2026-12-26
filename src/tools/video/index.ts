import {
  Download,
  Scissors,
  Shrink,
} from "lucide-react";
import type { ToolEntry } from "../types";

export const videoTools: ToolEntry[] = [
  {
    slug: "video-downloader",
    name: "Video downloader",
    summary: "Save a video from a link to the file or page.",
    icon: Download,
    keywords: "download link url save clip mp4 online",
    accepts: ["url"],
    network: "Sundry's server opens the link and passes the file to you. Nothing is stored.",
    load: () => import("./video-downloader"),
  },
  {
    slug: "trim-video",
    name: "Trim video",
    summary: "Keep only the part you need.",
    icon: Scissors,
    keywords: "cut clip shorten split length",
    accepts: ["video"],
    load: () => import("./trim-video"),
  },
  {
    slug: "compress-video",
    name: "Compress video",
    summary: "Shrink a video to send or upload.",
    icon: Shrink,
    keywords: "reduce size smaller mb whatsapp email",
    accepts: ["video"],
    load: () => import("./compress-video"),
  },
];
