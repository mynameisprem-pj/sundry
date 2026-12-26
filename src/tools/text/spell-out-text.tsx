"use client";

import { createTextTool } from "@/components/factories/text-tool";

const NATO =
  "Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu".split(" ");
const DIGITS = "Zero One Two Three Four Five Six Seven Eight Nine".split(" ");
const MARKS: Record<string, string> = { ".": "Dot", "-": "Dash", "@": "At", _: "Underscore", "/": "Slash", " ": "(space)" };

export default createTextTool({
  input: { label: "Name, code or email", sample: "PNR X7K2QD" },
  outputLabel: "Say it like this",
  transform: (text) =>
    [...text]
      .map((c) => {
        const letter = c.toUpperCase();
        const word = letter >= "A" && letter <= "Z" ? NATO[letter.charCodeAt(0) - 65] : /\d/.test(c) ? DIGITS[Number(c)] : (MARKS[c] ?? c);
        return c === "\n" ? "" : `${c}\t${word}`;
      })
      .join("\n"),
});
