/** Reads 1:30, 1:30:15, 1h 30m or 90m as seconds. A bare number counts as hours. */
export function parseTime(text: string): number {
  const value = text.trim().toLowerCase();
  const clock = /^(\d+):([0-5]?\d)(?::([0-5]?\d))?$/.exec(value);
  if (clock) return Number(clock[1]) * 3600 + Number(clock[2]) * 60 + Number(clock[3] ?? 0);
  const words = [...value.matchAll(/(\d+(?:\.\d+)?)\s*(hours?|hrs?|h|minutes?|mins?|m|seconds?|secs?|s)(?![a-z])/g)];
  if (words.length && !value.replace(/(\d+(?:\.\d+)?)\s*(hours?|hrs?|h|minutes?|mins?|m|seconds?|secs?|s)(?![a-z])/g, "").replace(/and|[\s,]/g, "")) {
    return words.reduce((sum, [, amount, unit]) => sum + Number(amount) * { h: 3600, m: 60, s: 1 }[unit[0] as "h" | "m" | "s"], 0);
  }
  if (/^\d+(\.\d+)?$/.test(value)) return Number(value) * 3600;
  throw new Error(`"${text.trim()}" is not a time I can read. Try 1:30 or 1h 30m.`);
}

export function showTime(seconds: number): string {
  const size = Math.abs(Math.round(seconds));
  const pad = (n: number) => String(n).padStart(2, "0");
  const rest = size % 60;
  return `${seconds < 0 ? "-" : ""}${Math.floor(size / 3600)}:${pad(Math.floor(size / 60) % 60)}${rest ? `:${pad(rest)}` : ""}`;
}
