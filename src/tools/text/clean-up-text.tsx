"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { flag } from "@/components/kit";

export default createTextTool({
  input: { sample: "This  text   was copied\nfrom a PDF, so it has\nstrange breaks.\n\n\n\nAnd “curly” quotes…" },
  options: {
    spaces: flag("Remove extra spaces", true),
    breaks: flag("Join broken lines", true, { hint: "Keeps paragraphs apart." }),
    blank: flag("Remove extra empty lines", true),
    quotes: flag("Make quotes straight"),
    tags: flag("Remove HTML tags"),
    emoji: flag("Remove emoji"),
  },
  transform(text, v) {
    let out = text.replace(/\r\n?/g, "\n").replace(/[\u200b\u200e\u200f\u2060\ufeff\u00ad]/g, "");
    if (v.tags) out = out.replace(/<\/?[a-z!][^>]*>/gi, "");
    if (v.emoji) out = out.replace(/\p{Extended_Pictographic}(?:\ufe0f|\u200d\p{Extended_Pictographic}|\p{Emoji_Modifier})*/gu, "");
    if (v.quotes) out = out.replace(/[“”„]/g, '"').replace(/[‘’‚]/g, "'").replace(/…/g, "...").replace(/[–—]/g, "-");
    if (v.breaks) out = out.replace(/([^\n])-\n(?=\p{Ll})/gu, "$1").replace(/([^\n])\n(?!\n)/g, "$1 ");
    if (v.spaces) out = out.replace(/[ \t\u00a0]+/g, " ").replace(/ ?\n ?/g, "\n").trim();
    if (v.blank) out = out.replace(/\n{3,}/g, "\n\n");
    return out;
  },
});
