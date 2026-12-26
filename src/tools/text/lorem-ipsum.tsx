"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { flag, num, pick } from "@/components/kit";
import { pickOne, randomInt } from "@/lib/random";

const WORDS =
  "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum".split(" ");
const words = (count: number) => Array.from({ length: count }, () => pickOne(WORDS)).join(" ");
const sentence = () => {
  const text = words(6 + randomInt(10));
  return `${text[0].toUpperCase()}${text.slice(1)}.`;
};
const many = (count: number, make: () => string) => Array.from({ length: count }, make);

export default createTextTool({
  options: {
    count: num("How many", 3, { min: 1, max: 500, step: 1 }),
    unit: pick("Of", "paragraphs", { paragraphs: "Paragraphs", sentences: "Sentences", words: "Words" }),
    classic: flag('Start with "Lorem ipsum"', true),
  },
  transform(_, { count, unit, classic }) {
    const amount = Math.min(500, Math.max(1, Math.floor(count) || 1));
    if (unit === "words") return classic ? [...WORDS.slice(0, Math.min(5, amount)), words(Math.max(0, amount - 5))].join(" ").trim() : words(amount);
    const text = unit === "sentences" ? many(amount, sentence).join(" ") : many(amount, () => many(4 + randomInt(3), sentence).join(" ")).join("\n\n");
    return classic ? `Lorem ipsum dolor sit amet, consectetur adipiscing elit. ${text}` : text;
  },
});
