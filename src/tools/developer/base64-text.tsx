"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { flag, pick } from "@/components/kit";
import { decodeBase64, encodeBase64 } from "@/lib/base64";

export default createTextTool({
  input: { sample: "Hello, नमस्ते 👋" },
  options: { mode: pick("Do this", "encode", { encode: "Encode", decode: "Decode" }), url: flag("Safe for web addresses", false, { when: (v) => v.mode === "encode" }) },
  mono: true,
  transform: (text, { mode, url }) => (mode === "encode" ? encodeBase64(text, url) : decodeBase64(text)),
});
