export function textStats(text: string) {
  const words = text.match(/[\p{L}\p{N}\p{M}]+(?:['’.-][\p{L}\p{N}\p{M}]+)*/gu) ?? [];
  return {
    words: words.length,
    characters: [...text].length,
    letters: [...text.replace(/\s/g, "")].length,
    sentences: text.match(/[^\s.!?।][^.!?।]*(?:[.!?।]+(?=\s|$)|$)/gu)?.filter((part) => part.trim()).length ?? 0,
    paragraphs: text.split(/\n\s*\n/).filter((part) => part.trim()).length,
    lines: text ? text.split("\n").length : 0,
  };
}

const wordsOf = (text: string) =>
  text
    .replace(/([\p{Ll}\d])(\p{Lu})/gu, "$1 $2")
    .split(/[^\p{L}\p{N}\p{M}]+/u)
    .filter(Boolean);
const capital = (word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
const SMALL = new Set("a an and as at but by for in nor of on or the to up yet".split(" "));
const perLine = (join: (words: string[]) => string) => (text: string) => text.split("\n").map((line) => join(wordsOf(line))).join("\n");

export const cases = {
  upper: (text: string) => text.toUpperCase(),
  lower: (text: string) => text.toLowerCase(),
  sentence: (text: string) => text.toLowerCase().replace(/(^|[.!?।]\s+|\n\s*)(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase()).replace(/\bi\b/g, "I"),
  title: (text: string) =>
    text.replace(/[^\n]+/g, (line) => {
      const last = line.trim().split(/\s+/).length - 1;
      let index = 0;
      return line.replace(/\S+/g, (word) => {
        const position = index++;
        return position && position !== last && SMALL.has(word.toLowerCase()) ? word.toLowerCase() : word.toLowerCase().replace(/\p{L}/u, (c) => c.toUpperCase());
      });
    }),
  camel: perLine((words) => words.map((word, i) => (i ? capital(word) : word.toLowerCase())).join("")),
  pascal: perLine((words) => words.map(capital).join("")),
  snake: perLine((words) => words.join("_").toLowerCase()),
  kebab: perLine((words) => words.join("-").toLowerCase()),
  constant: perLine((words) => words.join("_").toUpperCase()),
  alternating: (text: string) => [...text].map((c, i) => (i % 2 ? c.toUpperCase() : c.toLowerCase())).join(""),
};

export const slugify = (text: string, separator = "-") =>
  text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, separator)
    .replace(new RegExp(`^\\${separator}+|\\${separator}+$`, "g"), "");

/** Splits by what people see as one character, so emoji and accents stay whole. */
export const characters = (text: string) => ("Segmenter" in Intl ? [...new Intl.Segmenter().segment(text)].map((part) => part.segment) : [...text]);

export function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (clean.length <= 3) return clean ? 1 : 0;
  return Math.max(1, (clean.replace(/(?:[^laeiouy]es|[^laeiouytd]ed|[^laeiouy]e)$/, "").replace(/^y/, "").match(/[aeiouy]{1,2}/g) ?? []).length);
}
