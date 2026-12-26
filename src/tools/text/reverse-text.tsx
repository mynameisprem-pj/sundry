"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { pick } from "@/components/kit";
import { characters } from "@/lib/text";

export default createTextTool({
  input: { sample: "Was it a car or a cat I saw?" },
  options: { by: pick("Reverse", "letters", { letters: "Letters", words: "Words", lines: "Lines" }) },
  transform(text, { by }) {
    if (by === "lines") return text.split("\n").reverse().join("\n");
    return text
      .split("\n")
      .map((line) => (by === "words" ? line.split(/(\s+)/).reverse().join("") : characters(line).reverse().join("")))
      .join("\n");
  },
});
