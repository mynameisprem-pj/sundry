const NAMES: Record<string, string>[] = [
  {},
  {},
  {},
  Object.fromEntries("jan feb mar apr may jun jul aug sep oct nov dec".split(" ").map((name, i) => [name, String(i + 1)])),
  Object.fromEntries("sun mon tue wed thu fri sat".split(" ").map((name, i) => [name, String(i)])),
];
const LIMITS = [[0, 59], [0, 23], [1, 31], [1, 12], [0, 7]];

function field(text: string, index: number): Set<number> {
  const [low, high] = LIMITS[index];
  const values = new Set<number>();
  for (const part of text.toLowerCase().split(",")) {
    const match = /^(\*|[a-z\d]+)(?:-([a-z\d]+))?(?:\/(\d+))?$/.exec(part);
    const read = (value: string) => Number(NAMES[index][value] ?? value);
    const from = match?.[1] === "*" ? low : read(match?.[1] ?? "x");
    const to = match?.[1] === "*" ? high : match?.[2] ? read(match[2]) : match?.[3] ? high : from;
    const step = Number(match?.[3] ?? 1);
    if (!match || Number.isNaN(from) || Number.isNaN(to) || from < low || to > high || from > to || !step) throw new Error(`"${part}" does not fit in position ${index + 1}.`);
    for (let value = from; value <= to; value += step) values.add(index === 4 ? value % 7 : value);
  }
  return values;
}

/** The next times a five-part cron schedule will run, in local time. */
export function nextRuns(expression: string, after: Date, count: number): Date[] {
  const parts = expression.trim().split(/\s+/);
  if (parts.length !== 5) throw new Error("A schedule has five parts with spaces between them.");
  const [minutes, hours, days, months, weekdays] = parts.map(field);
  const anyDay = parts[2].startsWith("*");
  const anyWeekday = parts[4].startsWith("*");
  const found: Date[] = [];
  const date = new Date(after);
  date.setHours(0, 0, 0, 0);
  // Ten years covers 29 February.
  for (let i = 0; i < 3660 && found.length < count; i++, date.setDate(date.getDate() + 1)) {
    if (!months.has(date.getMonth() + 1)) continue;
    const day = days.has(date.getDate());
    const weekday = weekdays.has(date.getDay());
    // Cron's own rule: when both are given, either one is enough.
    if (anyDay || anyWeekday ? !(day && weekday) : !(day || weekday)) continue;
    for (const hour of [...hours].sort((a, b) => a - b))
      for (const minute of [...minutes].sort((a, b) => a - b)) {
        const run = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour, minute);
        if (run > after && run.getHours() === hour && found.length < count) found.push(run);
      }
  }
  return found;
}
