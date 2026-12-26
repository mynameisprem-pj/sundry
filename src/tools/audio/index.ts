import {
  Mic,
  MicVocal,
  RefreshCcw,
  Scissors,
  Volume2,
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
  {
    slug: "text-to-speech",
    name: "Text to speech",
    summary: "Hear any text read aloud.",
    icon: Volume2,
    keywords: "tts read aloud voice speak listen",
    accepts: ["text"],
    load: () => import("./text-to-speech"),
  },
  {
    slug: "speech-to-text",
    name: "Speech to text",
    summary: "Talk and watch it turn into words.",
    icon: MicVocal,
    keywords: "dictation voice typing transcribe speak hindi",
    network: "Your browser may send your voice to its own speech service, such as Google or Apple.",
    load: () => import("./speech-to-text"),
  },
];
