const DAY = 86_400_000;

/** Reads YYYY-MM-DD as a calendar date, away from time zones and clock changes. */
export function parseDay(text: string): Date {
  const [year, month, day] = text.split("-").map(Number);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  if (Number.isNaN(date.getTime())) throw new Error("Choose a valid date.");
  return date;
}

export const toDay = (date: Date) => date.toISOString().slice(0, 10);
export const daysBetween = (from: Date, to: Date) => Math.round((to.getTime() - from.getTime()) / DAY);
export const addDays = (date: Date, days: number) => new Date(date.getTime() + days * DAY);

/** Adds months and stays inside the month, so 31 January plus one is 28 or 29 February. */
export function addMonths(date: Date, months: number): Date {
  const next = new Date(date);
  next.setUTCDate(1);
  next.setUTCMonth(next.getUTCMonth() + months);
  const last = new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0)).getUTCDate();
  next.setUTCDate(Math.min(date.getUTCDate(), last));
  return next;
}

export function calendarGap(from: Date, to: Date) {
  const [start, end] = from <= to ? [from, to] : [to, from];
  let months = (end.getUTCFullYear() - start.getUTCFullYear()) * 12 + end.getUTCMonth() - start.getUTCMonth();
  if (addMonths(start, months) > end) months--;
  return { years: Math.floor(months / 12), months: months % 12, days: daysBetween(addMonths(start, months), end) };
}

export function workdays(from: Date, to: Date): number {
  let count = 0;
  const total = daysBetween(from, to);
  for (let i = 0; i <= total; i++) {
    const day = addDays(from, i).getUTCDay();
    if (day !== 0 && day !== 6) count++;
  }
  return count;
}

export const longDate = (date: Date) => date.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function isoWeek(date: Date): number {
  const thursday = addDays(date, 3 - ((date.getUTCDay() + 6) % 7));
  const first = new Date(Date.UTC(thursday.getUTCFullYear(), 0, 4));
  return 1 + Math.round((daysBetween(first, thursday) - 3 + ((first.getUTCDay() + 6) % 7)) / 7);
}
