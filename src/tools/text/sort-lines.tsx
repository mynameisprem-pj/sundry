"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { pick } from "@/components/kit";
import { shuffle } from "@/lib/random";

export default createTextTool({
  input: { label: "Your list", placeholder: "One item per line", sample: "item 10\nitem 2\napple\nBanana\ncherry" },
  options: { order: pick("Order", "az", { az: "A to Z", za: "Z to A", short: "Shortest first", long: "Longest first", flip: "Reverse the list", mix: "Shuffle" }) },
  transform(text, { order }) {
    const lines = text.split("\n").filter((line) => line.trim());
    const compare = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" }).compare;
    if (order === "az") lines.sort(compare);
    if (order === "za") lines.sort((a, b) => compare(b, a));
    if (order === "short") lines.sort((a, b) => a.length - b.length);
    if (order === "long") lines.sort((a, b) => b.length - a.length);
    if (order === "flip") lines.reverse();
    return (order === "mix" ? shuffle(lines) : lines).join("\n");
  },
});
