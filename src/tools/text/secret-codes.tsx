"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { pick, range } from "@/components/kit";

const shift = (text: string, by: number) =>
  text.replace(/[a-z]/gi, (c) => {
    const base = c <= "Z" ? 65 : 97;
    return String.fromCharCode(((((c.charCodeAt(0) - base + by) % 26) + 26) % 26) + base);
  });
const mirror = (text: string) => text.replace(/[a-z]/gi, (c) => String.fromCharCode((c <= "Z" ? 155 : 219) - c.charCodeAt(0)));

export default createTextTool({
  input: { sample: "Meet me at noon" },
  options: {
    code: pick("Code", "caesar", { caesar: "Caesar", rot13: "ROT13", atbash: "Atbash" }),
    by: range("Move letters by", 3, -25, 25, { when: (v) => v.code === "caesar", hint: "Use the negative number to decode." }),
  },
  transform: (text, { code, by }) => (code === "atbash" ? mirror(text) : shift(text, code === "rot13" ? 13 : by)),
});
