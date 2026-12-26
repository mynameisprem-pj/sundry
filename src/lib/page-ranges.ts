/** Reads "1-3, 5, 8-" into page numbers, keeping the order given. */
export function parsePages(text: string, total: number): number[] {
  const value = text.trim();
  if (!value || /^all$/i.test(value)) return Array.from({ length: total }, (_, i) => i + 1);
  return value.split(/[\s,]+/).filter(Boolean).flatMap((part) => {
    const match = /^(\d+)?(-)?(\d+)?$/.exec(part);
    if (!match || (!match[1] && !match[3])) throw new Error(`"${part}" is not a page. Write pages like 1-3, 5.`);
    const from = match[1] ? Number(match[1]) : 1;
    const to = match[2] ? (match[3] ? Number(match[3]) : total) : from;
    for (const page of [from, to]) if (page < 1 || page > total) throw new Error(`Page ${page} does not exist. This file has ${total}.`);
    const step = from <= to ? 1 : -1;
    return Array.from({ length: Math.abs(to - from) + 1 }, (_, i) => from + i * step);
  });
}
