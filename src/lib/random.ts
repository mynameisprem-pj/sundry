/** Unbiased random whole number in [0, max), from the browser's secure generator. */
export function randomInt(max: number): number {
  if (max <= 1) return 0;
  const limit = Math.floor(2 ** 32 / max) * max;
  const buffer = new Uint32Array(1);
  do crypto.getRandomValues(buffer);
  while (buffer[0] >= limit);
  return buffer[0] % max;
}

export const pickOne = <T>(items: readonly T[]): T => items[randomInt(items.length)];

export function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
