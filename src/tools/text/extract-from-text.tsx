"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { flag, pick } from "@/components/kit";

const patterns = {
  emails: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g,
  links: /https?:\/\/[^\s<>"')\]]+/g,
  phones: /(?:\+|\b)\d[\d\s().-]{7,16}\d\b/g,
  numbers: /-?\d[\d,]*(?:\.\d+)?/g,
  hashtags: /#[\p{L}\p{N}_]+/gu,
  mentions: /(?<![\w.])@[\w.]*\w/g,
};

export default createTextTool({
  input: { sample: "Write to help@example.com or sales@example.com, call +91 98765 43210, or see https://example.com/contact. #support" },
  options: {
    what: pick("Find all", "emails", { emails: "Email addresses", links: "Links", phones: "Phone numbers", numbers: "Numbers", hashtags: "Hashtags", mentions: "@mentions" }),
    unique: flag("Remove repeats", true),
  },
  transform(text, { what, unique }) {
    const found = (text.match(patterns[what]) ?? []).map((item) => (what === "links" ? item.replace(/[.,;:!?]+$/, "") : item));
    if (!found.length) throw new Error("None were found in this text.");
    return (unique ? [...new Set(found)] : found).join("\n");
  },
});
