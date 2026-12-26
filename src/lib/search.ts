import type { Tool } from "@/tools/types";

const STOP_WORDS = new Set(["a", "an", "the", "to", "my", "of", "in", "for", "from", "with", "how", "do", "i", "and", "tool", "online", "free"]);

export const tokenize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/** True when the words differ by one insertion, deletion, substitution or swap. */
export function isOneTypoApart(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < a.length && a[start] === b[start]) start++;
  const restA = a.slice(start);
  const restB = b.slice(start);
  if (restA.length === restB.length) {
    const swapped = restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2);
    return swapped || restA.slice(1) === restB.slice(1);
  }
  return restA.length > restB.length ? restA.slice(1) === restB : restA === restB.slice(1);
}

function scoreWord(query: string, word: string, loose: boolean): number {
  if (word === query) return 10;
  if (word.startsWith(query)) return 6 + (query.length / word.length) * 2;
  if (query.length >= 4 && query.startsWith(word) && word.length >= 4) return 5;
  if (!loose) return 0;
  if (query.length >= 3 && word.includes(query)) return 3;
  if (query.length >= 4 && isOneTypoApart(query, word)) return 3;
  if (query.length >= 4 && isOneTypoApart(query, word.slice(0, query.length))) return 2;
  return 0;
}

const best = (query: string, words: string[], loose: boolean) => words.reduce((top, word) => Math.max(top, scoreWord(query, word, loose)), 0);

export function scoreTool(tool: Tool, query: string, loose = false): number {
  const all = tokenize(query);
  const meaningful = all.filter((token) => !STOP_WORDS.has(token));
  const tokens = meaningful.length ? meaningful : all;
  if (!tokens.length) return 0;

  const name = tokenize(tool.name);
  const extra = tokenize(`${tool.keywords} ${tool.slug}`);
  const summary = tokenize(`${tool.summary} ${tool.category}`);

  let total = 0;
  let missed = 0;
  for (const token of tokens) {
    const score = Math.max(best(token, name, loose) * 3, best(token, extra, loose) * 2, best(token, summary, loose));
    if (!score) missed++;
    total += score;
  }
  // Long, chatty queries may contain words no tool knows. Short ones must match fully.
  if (missed > Math.floor(tokens.length / 3)) return 0;
  const phrase = tokens.join(" ");
  if (name.join(" ") === phrase) total += 30;
  else if (name.join(" ").startsWith(phrase)) total += 8;
  return total / tokens.length - missed * 3 - name.length * 0.2;
}

/** Best matches first. Typos and parts of words only count when nothing matches properly. */
export function searchTools(tools: Tool[], query: string, limit = 8): Tool[] {
  const rank = (loose: boolean) =>
    tools
      .map((tool) => ({ tool, score: scoreTool(tool, query, loose) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(({ tool }) => tool);
  const exact = rank(false);
  return exact.length ? exact : rank(true);
}
