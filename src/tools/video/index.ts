import {
  Download,
  FileMusic,
  RefreshCcw,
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
  {
    slug: "video-to-mp3",
    name: "Video to MP3",
    summary: "Save only the sound from a video.",
    icon: FileMusic,
    keywords: "extract audio music convert mp4 song",
    accepts: ["video"],
    load: () => import("./video-to-mp3"),
  },
  {
    slug: "convert-video",
    name: "Convert video",
    summary: "Switch between MP4, WebM, MOV, MKV and AVI.",
    icon: RefreshCcw,
    keywords: "format change mp4 webm mov mkv avi",
    accepts: ["video"],
    load: () => import("./convert-video"),
  },
];
