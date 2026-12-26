"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { flag, num, pick } from "@/components/kit";

const joins = { line: "\n", space: " ", none: "", comma: ", " };

export default createTextTool({
  input: { sample: "Happy birthday! 🎂" },
  options: {
    times: num("How many times", 10, { min: 1, max: 10000, step: 1 }),
    between: pick("Between each", "line", { line: "New line", space: "Space", comma: "Comma", none: "Nothing" }),
    number: flag("Number them"),
  },
  transform(text, { times, between, number }) {
    const count = Math.floor(times);
    if (!(count >= 1 && count <= 10000)) throw new Error("Choose from 1 to 10,000 times.");
    if (count * text.length > 5_000_000) throw new Error("That would be too much text. Repeat it fewer times.");
    return Array.from({ length: count }, (_, i) => (number ? `${i + 1}. ${text}` : text)).join(joins[between]);
  },
});
