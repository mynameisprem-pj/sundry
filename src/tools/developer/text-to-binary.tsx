"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { pick } from "@/components/kit";

export default createTextTool({
  input: { sample: "Hi" },
  options: { mode: pick("Do this", "encode", { encode: "Encode", decode: "Decode" }), base: pick("As", "2", { "2": "Binary", "16": "Hex", "10": "Decimal" }) },
  mono: true,
  transform(text, { mode, base }) {
    const radix = Number(base);
    const width = { "2": 8, "16": 2, "10": 1 }[base];
    if (mode === "encode") return Array.from(new TextEncoder().encode(text), (byte) => byte.toString(radix).padStart(width, "0")).join(" ");
    const joined = text.trim().replace(/0[xb]/gi, "");
    const parts = /\s|,/.test(joined) || base === "10" ? joined.split(/[\s,]+/) : (joined.match(new RegExp(`.{1,${width}}`, "g")) ?? []);
    const bytes = parts.map((part) => (/^[0-9a-f]+$/i.test(part) ? parseInt(part, radix) : NaN));
    if (bytes.some((byte) => Number.isNaN(byte) || byte > 255)) throw new Error("One of those values does not fit. Check the format you chose.");
    return new TextDecoder().decode(new Uint8Array(bytes));
  },
});
