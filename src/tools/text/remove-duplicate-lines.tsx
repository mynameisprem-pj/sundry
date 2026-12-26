"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { flag } from "@/components/kit";

export default createTextTool({
  input: { label: "Your list", placeholder: "One item per line", sample: "milk\nbread\nMilk\neggs\nbread" },
  options: { ignoreCase: flag("Treat capitals as the same", true), blanks: flag("Remove empty lines", true) },
  transform(text, { ignoreCase, blanks }) {
    const seen = new Set<string>();
    return text
      .split("\n")
      .filter((line) => {
        const key = ignoreCase ? line.trim().toLowerCase() : line.trim();
        if (!key) return !blanks;
        return !seen.has(key) && seen.add(key);
      })
      .join("\n");
  },
});
