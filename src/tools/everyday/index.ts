import {
  QrCode,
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
];
