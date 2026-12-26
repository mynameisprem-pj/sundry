import { gcd } from "./statistics";

export interface Fraction {
  top: bigint;
  bottom: bigint;
}

function simplify(top: bigint, bottom: bigint): Fraction {
  if (!bottom) throw new Error("A fraction cannot have zero at the bottom.");
  const divisor = gcd(top, bottom) || 1n;
  const sign = bottom < 0n ? -1n : 1n;
  return { top: (sign * top) / divisor, bottom: (sign * bottom) / divisor };
}

export function parseFraction(text: string): Fraction {
  const match = /^(-)?\s*(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/.exec(text.trim());
  if (match) {
    const [, minus, whole = "0", top, bottom] = match;
    return simplify((minus ? -1n : 1n) * (BigInt(whole) * BigInt(bottom) + BigInt(top)), BigInt(bottom));
  }
  const decimal = /^(-)?(\d*)(?:\.(\d+))?$/.exec(text.trim());
  if (!decimal || !(decimal[2] || decimal[3])) throw new Error(`"${text}" is not a number I can read. Try 1 1/2.`);
  const [, minus, whole, part = ""] = decimal;
  return simplify((minus ? -1n : 1n) * BigInt(`${whole}${part}`), 10n ** BigInt(part.length));
}

export const addFractions = (a: Fraction, b: Fraction) => simplify(a.top * b.bottom + b.top * a.bottom, a.bottom * b.bottom);
export const multiplyFractions = (a: Fraction, b: Fraction) => simplify(a.top * b.top, a.bottom * b.bottom);
export const divideFractions = (a: Fraction, b: Fraction) => {
  if (!b.top) throw new Error("You cannot divide by zero.");
  return simplify(a.top * b.bottom, a.bottom * b.top);
};
export const toDecimal = ({ top, bottom }: Fraction) => Number(top) / Number(bottom);

export function showFraction({ top, bottom }: Fraction, mixed = false): string {
  if (bottom === 1n) return `${top}`;
  const size = top < 0n ? -top : top;
  if (!mixed || size < bottom) return `${top}/${bottom}`;
  return `${top < 0n ? "-" : ""}${size / bottom} ${size % bottom}/${bottom}`;
}
