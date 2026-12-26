"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { flag, str } from "@/components/kit";

export default createTextTool({
  input: { sample: "Dear Name, your order is ready, Name." },
  options: { find: str("Find", "Name"), replace: str("Replace with", "Asha"), matchCase: flag("Match capitals"), regex: flag("Use a pattern (regex)") },
  transform(text, { find, replace, matchCase, regex }) {
    if (!find) return text;
    let pattern: RegExp;
    try {
      pattern = new RegExp(regex ? find : find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), matchCase ? "g" : "gi");
    } catch {
      throw new Error("That pattern is not valid. Turn off regex to search for plain text.");
    }
    return regex ? text.replace(pattern, replace) : text.replace(pattern, () => replace);
  },
});
