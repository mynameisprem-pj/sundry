import {
  Mic,
  RefreshCcw,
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
  {
    slug: "convert-audio",
    name: "Convert audio",
    summary: "Switch between MP3, WAV, M4A, OGG and FLAC.",
    icon: RefreshCcw,
    keywords: "format change mp3 wav m4a ogg flac music song",
    accepts: ["audio"],
    load: () => import("./convert-audio"),
  },
  {
    slug: "voice-recorder",
    name: "Voice recorder",
    summary: "Record your voice and save it.",
    icon: Mic,
    keywords: "sound audio memo record microphone",
    load: () => import("./voice-recorder"),
  },
];
