import { describe, expect, it } from "vitest";
import { nextRuns } from "@/lib/cron";
import { addMonths, calendarGap, daysBetween, isoWeek, parseDay, toDay, workdays } from "@/lib/dates";
import { parseTime, showTime } from "@/lib/time";
import { instantIn, offsetAt } from "@/lib/zones";

describe("dates", () => {
  it("keeps month ends inside the month", () => {
    expect(toDay(addMonths(parseDay("2024-01-31"), 1))).toBe("2024-02-29");
    expect(toDay(addMonths(parseDay("2023-01-31"), 1))).toBe("2023-02-28");
  });
  it("counts age across a leap day", () => {
    expect(calendarGap(parseDay("2000-02-29"), parseDay("2026-03-01"))).toEqual({ years: 26, months: 0, days: 1 });
    expect(calendarGap(parseDay("1990-05-20"), parseDay("2026-05-19"))).toMatchObject({ years: 35, months: 11 });
  });
  it("counts days and workdays", () => {
    expect(daysBetween(parseDay("2024-01-01"), parseDay("2025-01-01"))).toBe(366);
    expect(workdays(parseDay("2026-01-05"), parseDay("2026-01-11"))).toBe(5);
  });
  it.each([["2026-01-01", 1], ["2024-12-30", 1], ["2021-01-03", 53], ["2020-12-31", 53]])("week of %s", (day, week) => expect(isoWeek(parseDay(day))).toBe(week));
});

describe("time", () => {
  it.each([["1:30", 5400], ["1:30:15", 5415], ["1h 30m", 5400], ["90m", 5400], ["2 hours and 5 mins", 7500], ["1.5", 5400]])("reads %s", (text, seconds) => expect(parseTime(text)).toBe(seconds));
  it("refuses nonsense", () => expect(() => parseTime("soon")).toThrow());
  it("writes times", () => {
    expect(showTime(5415)).toBe("1:30:15");
    expect(showTime(-3600)).toBe("-1:00");
  });
});

describe("time zones", () => {
  it("turns a wall clock time into an instant", () => {
    expect(instantIn("2026-01-15T09:00", "Asia/Kolkata").toISOString()).toBe("2026-01-15T03:30:00.000Z");
    expect(instantIn("2026-07-15T09:00", "America/New_York").toISOString()).toBe("2026-07-15T13:00:00.000Z");
  });
  it("follows clock changes", () => {
    expect(offsetAt(new Date("2026-01-01T00:00Z"), "Europe/London")).not.toBe(offsetAt(new Date("2026-07-01T00:00Z"), "Europe/London"));
  });
});

describe("cron", () => {
  const show = (text: string, from = "2026-01-02T10:07:00") => nextRuns(text, new Date(from), 2).map((run) => `${run.getMonth() + 1}/${run.getDate()} ${run.getHours()}:${run.getMinutes()}`);
  it("steps through minutes", () => expect(show("*/15 * * * *")).toEqual(["1/2 10:15", "1/2 10:30"]));
  it("skips the weekend", () => expect(show("0 9 * * mon-fri")).toEqual(["1/5 9:0", "1/6 9:0"]));
  it("treats 7 as Sunday", () => expect(show("0 0 * * 7")).toEqual(["1/4 0:0", "1/11 0:0"]));
  it("accepts either day rule when both are set", () => expect(show("0 0 13 * 5", "2026-01-10T00:00:00")).toEqual(["1/13 0:0", "1/16 0:0"]));
  it.each(["60 * * * *", "* * *", "a * * * *", "*/0 * * * *"])("refuses %s", (text) => expect(() => show(text)).toThrow());
});
