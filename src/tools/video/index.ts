import {
  Download,
  Scissors,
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
];
