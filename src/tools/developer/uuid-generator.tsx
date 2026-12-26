"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { flag, num, pick } from "@/components/kit";
import { uuidV7 } from "@/lib/uuid";

export default createTextTool({
  options: { count: num("How many", 5, { min: 1, max: 1000, step: 1 }), version: pick("Version", "4", { "4": "v4, random", "7": "v7, sortable" }), upper: flag("Capital letters") },
  outputLabel: "UUIDs",
  mono: true,
  fileName: "uuids.txt",
  transform(_, { count, version, upper }) {
    const list = Array.from({ length: Math.min(1000, Math.max(1, Math.floor(count) || 1)) }, () => (version === "7" ? uuidV7() : crypto.randomUUID())).join("\n");
    return upper ? list.toUpperCase() : list;
  },
});
