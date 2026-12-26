"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { pick } from "@/components/kit";
import { cases } from "@/lib/text";

export default createTextTool({
  input: { sample: "the quick brown fox jumps over the lazy dog. it was not amused." },
  options: {
    style: pick("Change to", "sentence", {
      sentence: "Sentence case",
      title: "Title Case",
      upper: "UPPER CASE",
      lower: "lower case",
      camel: "camelCase",
      pascal: "PascalCase",
      snake: "snake_case",
      kebab: "kebab-case",
      constant: "CONSTANT_CASE",
      alternating: "aLtErNaTiNg",
    }),
  },
  transform: (text, { style }) => cases[style](text),
});
