import {
  Download,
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
];
