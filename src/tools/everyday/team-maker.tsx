"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { num, pick } from "@/components/kit";
import { shuffle } from "@/lib/random";

export default createTextTool({
  input: { label: "Names, one per line", placeholder: "Asha\nBen\nChitra", sample: "Asha\nBen\nChitra\nDev\nEsha\nFarid\nGita\nHari" },
  outputLabel: "Teams",
  options: { by: pick("Make", "teams", { teams: "This many teams", size: "Teams of this size", pick: "Pick some names" }), count: num("Number", 2, { min: 1, step: 1 }) },
  transform(text, { by, count }) {
    const names = shuffle(text.split("\n").map((name) => name.trim()).filter(Boolean));
    const amount = Math.floor(count);
    if (!(amount >= 1)) throw new Error("Enter 1 or more.");
    if (by === "pick") return names.slice(0, amount).join("\n");
    const total = Math.min(names.length, by === "teams" ? amount : Math.ceil(names.length / amount));
    return Array.from({ length: total }, (_, team) => `Team ${team + 1}\n${names.filter((_, i) => i % total === team).join("\n")}`).join("\n\n");
  },
});
