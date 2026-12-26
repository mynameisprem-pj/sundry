import {
  AudioLines,
  Calculator,
  Clapperboard,
  Code2,
  FileText,
  FolderArchive,
  Image,
  Ruler,
  ShieldCheck,
  Type,
  Umbrella,
} from "lucide-react";
import type { Category } from "./types";

export const categories: Category[] = [
  { id: "image", name: "Images", blurb: "Crop, shrink, convert and touch up pictures.", icon: Image },
  { id: "pdf", name: "PDF", blurb: "Merge, split, sign and tidy documents.", icon: FileText },
  { id: "video", name: "Video", blurb: "Save, trim, shrink and record clips.", icon: Clapperboard },
  { id: "audio", name: "Audio", blurb: "Cut, convert, record and speak.", icon: AudioLines },
  { id: "text", name: "Text", blurb: "Count, clean and rewrite words.", icon: Type },
  { id: "files", name: "Files", blurb: "Zip, open and turn files into something else.", icon: FolderArchive },
  { id: "calculate", name: "Calculators", blurb: "Money, health, dates and school sums.", icon: Calculator },
  { id: "convert", name: "Converters", blurb: "Units, currency, numbers and time zones.", icon: Ruler },
  { id: "everyday", name: "Everyday", blurb: "QR codes, timers, lists and quick decisions.", icon: Umbrella },
  { id: "privacy", name: "Privacy", blurb: "Passwords, encryption and safe checks.", icon: ShieldCheck },
  { id: "developer", name: "Developer", blurb: "Format, decode, generate and test.", icon: Code2 },
];
