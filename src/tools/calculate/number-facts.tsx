"use client";

import { createCalculator } from "@/components/factories/calculator";
import { num } from "@/components/kit";
import { gcd, primeFactors } from "@/lib/statistics";

export default createCalculator({
  options: {
    a: num("Number", 36, { min: 1, max: 1e12, step: 1 }),
    b: num("Second number", 48, { min: 1, max: 1e12, step: 1, hint: "For the common factor and multiple." }),
  },
  compute({ a, b }) {
    if (!Number.isInteger(a) || !Number.isInteger(b)) throw new Error("Use whole numbers.");
    const factors = primeFactors(a);
    const divisors: number[] = [];
    for (let i = 1; i * i <= a && divisors.length < 400; i++) if (a % i === 0) divisors.push(i, ...(i * i === a ? [] : [a / i]));
    const shared = gcd(BigInt(a), BigInt(b));
    return [
      ["Largest common factor (HCF)", String(shared), "main"],
      ["Smallest common multiple (LCM)", ((BigInt(a) * BigInt(b)) / shared).toLocaleString("en-US")],
      [`Is ${a} prime?`, factors.length === 1 ? "Yes" : "No"],
      ["Prime factors", factors.length ? factors.join(" × ") : "None"],
      ["Divides evenly by", divisors.sort((x, y) => x - y).slice(0, 40).join(", ")],
    ];
  },
});
