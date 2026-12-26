"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { flag, pick } from "@/components/kit";
import { parseJson, sortKeys } from "@/lib/json";

export default createTextTool({
  input: { label: "JSON", placeholder: '{"name": "Asha"}', sample: '{"name":"Asha","skills":["design","code"],"address":{"city":"Pune","pin":411001}}' },
  outputLabel: "Formatted",
  options: { indent: pick("Indent", "2", { "2": "2 spaces", "4": "4 spaces", tab: "Tab", "0": "Minify" }), sort: flag("Sort keys") },
  mono: true,
  fileName: "data.json",
  transform(text, { indent, sort }) {
    const value = parseJson(text);
    return JSON.stringify(sort ? sortKeys(value) : value, null, indent === "tab" ? "\t" : Number(indent));
  },
});
