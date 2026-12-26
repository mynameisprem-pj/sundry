"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { pick } from "@/components/kit";
import { parseJson } from "@/lib/json";

export default createTextTool({
  input: { sample: "name: Asha\nskills:\n  - design\n  - code\nremote: true", placeholder: "Paste YAML or JSON" },
  options: { to: pick("Convert to", "json", { json: "JSON", yaml: "YAML" }) },
  mono: true,
  fileName: "data.txt",
  async transform(text, { to }) {
    const { load, dump } = await import("js-yaml");
    if (to === "yaml") return dump(/^\s*[[{]/.test(text) ? parseJson(text) : load(text), { lineWidth: 120 });
    try {
      // JSON is also valid YAML, so this reads both.
      return JSON.stringify(load(text), null, 2);
    } catch (error) {
      throw new Error(`This is not valid YAML. ${(error as Error).message.split("\n")[0]}`);
    }
  },
});
