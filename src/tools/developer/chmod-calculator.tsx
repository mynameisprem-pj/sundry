"use client";

import { createCalculator } from "@/components/factories/calculator";
import { str } from "@/components/kit";

const LETTERS = ["r", "w", "x"];
const WORDS = ["read", "write", "run"];

function toMode(text: string): number[] {
  const value = text.trim();
  if (/^0?[0-7]{3}$/.test(value)) return [...value.slice(-3)].map(Number);
  const letters = value.replace(/^[-dl](?=.{9}$)/, "");
  if (/^([r-][w-][x-]){3}$/.test(letters)) return [0, 3, 6].map((at) => [4, 2, 1].reduce((sum, bit, i) => sum + (letters[at + i] === "-" ? 0 : bit), 0));
  throw new Error("Write three digits from 0 to 7, or letters like rwxr-xr-x.");
}

export default createCalculator({
  options: { mode: str("Permissions", "755", { hint: "Write 755 or rwxr-xr-x" }) },
  compute({ mode }) {
    const digits = toMode(mode);
    const has = (digit: number, i: number) => digit & (4 >> i);
    const letters = digits.map((digit) => LETTERS.map((letter, i) => (has(digit, i) ? letter : "-")).join("")).join("");
    const words = (digit: number) => WORDS.filter((_, i) => has(digit, i)).join(", ") || "nothing";
    return [
      [/[a-z-]/.test(mode) ? "As numbers" : "As letters", /[a-z-]/.test(mode) ? digits.join("") : letters, "main"],
      ["Owner can", words(digits[0])],
      ["Group can", words(digits[1])],
      ["Everyone else can", words(digits[2])],
      ["Command", `chmod ${digits.join("")} file`],
    ];
  },
});
