"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num } from "@/components/kit";
import { formatNumber } from "@/lib/format";
import { gcd } from "@/lib/statistics";

export default createCalculator({
  options: { width: num("Width", 1920, { min: 1 }), height: num("Height", 1080, { min: 1 }), next: num("New width", 1280, { min: 1 }) },
  compute({ width, height, next }) {
    const whole = Number.isInteger(width) && Number.isInteger(height);
    const divisor = whole ? Number(gcd(BigInt(width), BigInt(height))) : 1;
    return [
      ["Shape", whole ? `${width / divisor}:${height / divisor}` : `${formatNumber(width / height, 3)}:1`, "main"],
      [`Height at ${next} wide`, formatNumber((next * height) / width, 2)],
      ["As a decimal", formatNumber(width / height, 4)],
      ["Megapixels", formatNumber((width * height) / 1e6, 2)],
    ];
  },
});
