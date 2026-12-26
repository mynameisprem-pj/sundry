export function parseBase(text: string, base: number): bigint {
  const value = text.trim().toLowerCase().replace(/[\s_]/g, "").replace(/^(-?)0[xbo]/, "$1");
  const negative = value.startsWith("-");
  const digits = negative ? value.slice(1) : value;
  let total = 0n;
  if (!digits) throw new Error("Write a number first.");
  for (const c of digits) {
    const digit = parseInt(c, 36);
    if (Number.isNaN(digit) || digit >= base) throw new Error(`"${c}" cannot be used in base ${base}.`);
    total = total * BigInt(base) + BigInt(digit);
  }
  return negative ? -total : total;
}

const ROMAN: [number, string][] = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];

export function toRoman(value: number): string {
  if (!Number.isInteger(value) || value < 1 || value > 3999) throw new Error("Roman numerals here go from 1 to 3999.");
  let left = value;
  return ROMAN.map(([size, letters]) => {
    const count = Math.floor(left / size);
    left -= count * size;
    return letters.repeat(count);
  }).join("");
}

export function fromRoman(text: string): number {
  const value = text.trim().toUpperCase();
  let index = 0;
  let total = 0;
  for (const [size, letters] of ROMAN)
    while (value.startsWith(letters, index)) {
      total += size;
      index += letters.length;
    }
  // Writing the answer back catches wrong orders such as IIX.
  if (!value || index < value.length || total > 3999 || toRoman(total) !== value) throw new Error(`"${text}" is not a proper Roman numeral.`);
  return total;
}

const ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const TENS = "  twenty thirty forty fifty sixty seventy eighty ninety".split(" ");

const below1000 = (n: number): string => {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : "");
  return `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${below1000(n % 100)}` : ""}`;
};

const SCALES = {
  international: [[10n ** 12n, "trillion"], [10n ** 9n, "billion"], [10n ** 6n, "million"], [1000n, "thousand"]],
  indian: [[10n ** 7n, "crore"], [10n ** 5n, "lakh"], [1000n, "thousand"]],
} as const;

export function inWords(value: bigint, system: keyof typeof SCALES): string {
  if (value < 0n) return `minus ${inWords(-value, system)}`;
  if (value < 1000n) return below1000(Number(value));
  for (const [size, name] of SCALES[system]) {
    if (value < size) continue;
    const rest = value % size;
    return `${inWords(value / size, system)} ${name}${rest ? `${rest < 100n ? " and" : ""} ${inWords(rest, system)}` : ""}`;
  }
  return below1000(Number(value));
}
