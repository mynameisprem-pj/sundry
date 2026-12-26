"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { pick } from "@/components/kit";
import { slugify } from "@/lib/text";

export default createTextTool({
  input: { label: "Titles, one per line", sample: "10 Easy Dinners & Snacks for Kids!\nCafé crème at home" },
  outputLabel: "Slugs",
  options: { separator: pick("Between words", "-", { "-": "Dash", _: "Underscore" }) },
  transform: (text, { separator }) => text.split("\n").map((line) => slugify(line, separator)).join("\n"),
});
