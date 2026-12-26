"use client";

import { CopyButton, Results, type Row } from "@/components/kit";
import { localZone } from "@/lib/zones";

export default function BrowserDetails() {
  const extra = navigator as Navigator & { deviceMemory?: number; connection?: { effectiveType?: string } };
  const rows: Row[] = [
    ["Browser", navigator.userAgent],
    ["Screen", `${screen.width} × ${screen.height}`],
    ["Window", `${innerWidth} × ${innerHeight}`],
    ["Pixel ratio", devicePixelRatio],
    ["Languages", navigator.languages.join(", ")],
    ["Time zone", localZone()],
    ["Processor threads", navigator.hardwareConcurrency],
    ["Memory", extra.deviceMemory ? `${extra.deviceMemory} GB or more` : "Not shared"],
    ["Touch", navigator.maxTouchPoints ? `${navigator.maxTouchPoints} points` : "No"],
    ["Connection", extra.connection?.effectiveType ?? "Not shared"],
    ["Cookies", navigator.cookieEnabled ? "On" : "Off"],
    ["Prefers dark", matchMedia("(prefers-color-scheme: dark)").matches ? "Yes" : "No"],
  ];
  return (
    <div className="stack narrow">
      <Results rows={rows} />
      <CopyButton text={rows.map(([label, value]) => `${label}: ${String(value)}`).join("\n")} label="Copy all, for a support request" />
    </div>
  );
}
