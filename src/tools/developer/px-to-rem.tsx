"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num } from "@/components/kit";
import { formatNumber } from "@/lib/format";

export default createCalculator({
  options: { px: num("Pixels", 24), root: num("Base size", 16, { min: 1, unit: "px" }), width: num("Screen width", 1440, { min: 1, unit: "px" }) },
  compute: ({ px, root, width }) => [
    ["In rem", `${formatNumber(px / root, 4)}rem`, "main"],
    ["In vw", `${formatNumber((px / width) * 100, 3)}vw`],
    ["In points", `${formatNumber(px * 0.75, 2)}pt`],
    [`${px} rem is`, `${formatNumber(px * root)}px`],
  ],
});
