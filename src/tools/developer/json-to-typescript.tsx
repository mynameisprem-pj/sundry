"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { str } from "@/components/kit";
import { jsonToTypes, parseJson } from "@/lib/json";

export default createTextTool({
  input: { label: "JSON", sample: '{"id":1,"name":"Asha","orders":[{"sku":"A1","qty":2},{"sku":"B2","gift":true}]}' },
  outputLabel: "TypeScript",
  options: { name: str("Main type name", "Root") },
  mono: true,
  fileName: "types.ts",
  transform: (text, { name }) => jsonToTypes(parseJson(text), /^[A-Za-z_$][\w$]*$/.test(name) ? name : "Root"),
});
