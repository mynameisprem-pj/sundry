"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { range } from "@/components/kit";
import { shrinkSvg } from "@/lib/svg";

export default createTextTool({
  input: {
    label: "SVG code",
    placeholder: "<svg …>",
    sample: '<?xml version="1.0"?>\n<!-- Made in an editor -->\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">\n  <metadata>Notes</metadata>\n  <g>\n    <path d="M12.000001 2.123456 L20.98765 20.123456 L3.01234 20.123456 Z" />\n  </g>\n</svg>',
  },
  options: { decimals: range("Decimal places", 2, 0, 5, { hint: "Fewer means smaller. 2 suits most icons." }) },
  transform: (text, { decimals }) => shrinkSvg(text, decimals),
  mono: true,
  fileName: "small.svg",
});
