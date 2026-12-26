import {
  ListTodo,
  QrCode,
  ScanQrCode,
  Timer,
  Watch,
  Wifi,
} from "lucide-react";
import type { ToolEntry } from "../types";

export const everydayTools: ToolEntry[] = [
  {
    slug: "qr-code-generator",
    name: "QR code maker",
    summary: "Make a code for a link, Wi-Fi, contact or UPI.",
    icon: QrCode,
    keywords: "generator create barcode wifi upi payment link vcard",
    accepts: ["url", "text"],
    load: () => import("./qr-code-generator"),
  },
  {
    slug: "qr-code-scanner",
    name: "QR code scanner",
    summary: "Read a code from your camera or a picture.",
    icon: ScanQrCode,
    keywords: "reader scan decode camera barcode",
    accepts: ["image"],
    load: () => import("./qr-code-scanner"),
  },
  {
    slug: "timer",
    name: "Timer",
    summary: "Count down and hear a chime.",
    icon: Timer,
    keywords: "countdown alarm kitchen egg minutes clock",
    load: () => import("./timer"),
  },
  {
    slug: "stopwatch",
    name: "Stopwatch",
    summary: "Time anything, with laps.",
    icon: Watch,
    keywords: "lap time clock race",
    load: () => import("./stopwatch"),
  },
  {
    slug: "to-do-list",
    name: "To-do list",
    summary: "A simple list that remembers itself.",
    icon: ListTodo,
    keywords: "tasks checklist todo shopping grocery reminder",
    load: () => import("./to-do-list"),
  },
  {
    slug: "internet-speed-test",
    name: "Internet speed test",
    summary: "Check download, upload and delay.",
    icon: Wifi,
    keywords: "broadband network mbps ping bandwidth connection",
    network: "Sends and receives test data with Cloudflare's speed service.",
    load: () => import("./internet-speed-test"),
  },
];
