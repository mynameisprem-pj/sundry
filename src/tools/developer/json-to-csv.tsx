"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { parseJson } from "@/lib/json";

const flatten = (value: Record<string, unknown>, prefix = ""): Record<string, unknown> =>
  Object.assign(
    {},
    ...Object.entries(value).map(([key, item]) =>
      item && typeof item === "object" && !Array.isArray(item) ? flatten(item as Record<string, unknown>, `${prefix}${key}.`) : { [prefix + key]: Array.isArray(item) ? JSON.stringify(item) : item },
    ),
  );

export default createTextTool({
  input: { label: "JSON list", placeholder: '[{"name": "Asha"}]', sample: '[{"name":"Asha","city":{"name":"Pune"}},{"name":"Ben","age":31}]' },
  outputLabel: "CSV",
  mono: true,
  fileName: "data.csv",
  async transform(text) {
    const value = parseJson(text);
    const list = Array.isArray(value) ? value : [value];
    if (!list.every((item) => item && typeof item === "object" && !Array.isArray(item))) throw new Error("This needs a list of objects, like [{…}, {…}].");
    const rows = list.map((item) => flatten(item as Record<string, unknown>));
    const { default: Papa } = await import("papaparse");
    return Papa.unparse({ fields: [...new Set(rows.flatMap(Object.keys))], data: rows });
  },
});
