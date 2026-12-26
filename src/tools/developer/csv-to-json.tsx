"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { flag } from "@/components/kit";

export default createTextTool({
  input: { label: "CSV", placeholder: "name,age", sample: "name,age,city\nAsha,29,Pune\nBen,31,Leeds" },
  outputLabel: "JSON",
  options: { header: flag("The first row holds the names", true), types: flag("Turn numbers and true/false into values", true) },
  mono: true,
  fileName: "data.json",
  async transform(text, { header, types }) {
    const { default: Papa } = await import("papaparse");
    const { data } = Papa.parse(text.trim(), { header, dynamicTyping: types, skipEmptyLines: true });
    return JSON.stringify(data, null, 2);
  },
});
