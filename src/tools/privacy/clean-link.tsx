"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { cleanLink } from "@/lib/links";

export default createTextTool({
  input: { label: "Links", placeholder: "One link per line", sample: "https://example.com/shoes?id=42&utm_source=newsletter&utm_campaign=sale&fbclid=IwAR0abc" },
  outputLabel: "Clean links",
  transform: (text) => text.split("\n").map(cleanLink).join("\n"),
});
