"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { pick } from "@/components/kit";

export default createTextTool({
  input: { sample: "tea & cake, 50% off" },
  options: { mode: pick("Do this", "part", { part: "Encode a value", whole: "Encode a whole link", decode: "Decode" }) },
  mono: true,
  transform(text, { mode }) {
    if (mode === "part") return encodeURIComponent(text);
    if (mode === "whole") return encodeURI(text);
    try {
      return decodeURIComponent(text.replace(/\+/g, " "));
    } catch {
      throw new Error("There is a stray % sign, so this cannot be decoded.");
    }
  },
});
