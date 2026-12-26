import { formatNumber } from "./format";
import { evaluate } from "./math";
import { convertUnit, findUnits } from "./units";

export interface InstantAnswer {
  question: string;
  answer: string;
}

/** Answers sums and unit conversions typed straight into the search box. */
export function instantAnswer(query: string): InstantAnswer | null {
  const text = query.trim();
  const conversion = /^([-+]?[\d.,]+)\s*([^\d\s].*?)\s+(?:to|in|into|as|=)\s+(.+)$/i.exec(text);
  if (conversion) {
    const value = Number(conversion[1].replace(/,/g, ""));
    const units = findUnits(conversion[2], conversion[3]);
    if (units && Number.isFinite(value)) {
      const [from, to] = units;
      return {
        question: `${formatNumber(value)} ${from.symbol}`,
        answer: `${formatNumber(convertUnit(value, from, to), 4)} ${to.symbol}`,
      };
    }
  }
  if (/\d/.test(text) && /[-+*/^%×÷!(]|sqrt| of /i.test(text) && !/^\d{1,4}[-/]\d{1,2}[-/]\d{1,4}$/.test(text)) {
    try {
      const value = evaluate(text);
      if (Number.isFinite(value)) return { question: text, answer: formatNumber(value, 8) };
    } catch {
      // Not a sum. Fall through to tool search.
    }
  }
  return null;
}
