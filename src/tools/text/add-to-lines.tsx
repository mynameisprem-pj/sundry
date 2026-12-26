"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { flag, str } from "@/components/kit";

export default createTextTool({
  input: { label: "Your list", placeholder: "One item per line", sample: "apples\npears\nplums" },
  options: { before: str("Add before", "- "), after: str("Add after"), number: flag("Number the lines"), join: flag("Join into one line"), comma: str("Join with", ", ", { when: (v) => !!v.join }) },
  transform(text, { before, after, number, join, comma }) {
    let count = 0;
    const lines = text.split("\n").map((line) => (line.trim() ? `${number ? `${++count}. ` : ""}${before}${line}${after}` : line));
    return join ? lines.filter((line) => line.trim()).join(comma) : lines.join("\n");
  },
});
