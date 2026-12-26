"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { pick } from "@/components/kit";
import { escapeHtml } from "@/lib/print";

export default createTextTool({
  input: { sample: '<a href="/tea">Tea & cake</a>' },
  options: { mode: pick("Do this", "escape", { escape: "Escape", unescape: "Unescape" }) },
  mono: true,
  transform: (text, { mode }) => (mode === "escape" ? escapeHtml(text) : (new DOMParser().parseFromString(text.replace(/</g, "&lt;"), "text/html").documentElement.textContent ?? "")),
});
