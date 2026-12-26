"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { flag, num, range } from "@/components/kit";
import { makePassword } from "@/lib/passwords";

export default createTextTool({
  options: {
    length: range("Length", 18, 6, 64),
    upper: flag("Capital letters", true),
    lower: flag("Small letters", true),
    digits: flag("Numbers", true),
    symbols: flag("Symbols", true),
    clear: flag("Skip look-alikes such as l, 1, O and 0"),
    count: num("How many", 1, { min: 1, max: 100, step: 1 }),
  },
  outputLabel: "Password",
  mono: true,
  fileName: "passwords.txt",
  transform: (_, { length, count, ...use }) => Array.from({ length: Math.min(100, Math.max(1, Math.floor(count) || 1)) }, () => makePassword(length, use)).join("\n"),
});
