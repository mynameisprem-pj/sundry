"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { flag, pick, range } from "@/components/kit";
import { makePassphrase } from "@/lib/passwords";

export default createTextTool({
  options: {
    words: range("Words", 5, 3, 10, { hint: "Five or more is strong for most accounts." }),
    separator: pick("Between words", "-", { "-": "Dash", ".": "Dot", _: "Underscore", " ": "Space" }),
    capitals: flag("Capital letters", true),
    digit: flag("Add a number", true),
  },
  outputLabel: "Passphrase",
  mono: true,
  transform: (_, { words, separator, capitals, digit }) => makePassphrase(words, separator, capitals, digit),
});
