import {
  Scissors,
} from "lucide-react";
import type { ToolEntry } from "../types";

export const audioTools: ToolEntry[] = [
  {
    slug: "trim-audio",
    name: "Trim audio",
    summary: "Cut a song or recording, or make a ringtone.",
    icon: Scissors,
    keywords: "cut mp3 cutter ringtone song shorten music clip",
    accepts: ["audio"],
    load: () => import("./trim-audio"),
  },
];
