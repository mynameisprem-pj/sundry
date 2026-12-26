import { describe, expect, it } from "vitest";
import { instantAnswer } from "@/lib/instant";
import { evaluate } from "@/lib/math";
import { convertUnit, unitFamilies, type Unit } from "@/lib/units";

describe("evaluate", () => {
  it.each([
    ["2 + 3 * 4", 14],
    ["(2 + 3) * 4", 20],
    ["2^3^2", 512],
    ["-2^2", -4],
    ["10 / 4", 2.5],
    ["15% of 240", 36],
    ["sqrt(81)", 9],
    ["5!", 120],
    ["1,000 + 1", 1001],
  ])("%s", (sum, answer) => expect(evaluate(sum)).toBeCloseTo(answer, 9));
  it("works in degrees", () => expect(evaluate("sin(30)", { degrees: true })).toBeCloseTo(0.5));
  it.each(["2 +", "(1", "alert(1)", "1 2"])("refuses %s", (sum) => expect(() => evaluate(sum)).toThrow());
});

describe("instantAnswer", () => {
  it.each([
    ["5 kg to lb", "11.0231 lb"],
    ["100 f to c", "37.7778 °C"],
    ["1 mile in km", "1.6093 km"],
    ["12*8", "96"],
  ])("%s", (query, answer) => expect(instantAnswer(query)?.answer).toBe(answer));
  it.each(["merge pdf", "mp4 to mp3", "2024-01-05", "crop"])("leaves %s to the search", (query) => expect(instantAnswer(query)).toBeNull());
});

it("converts every unit there and back", () => {
  for (const units of Object.values(unitFamilies) as Unit[][])
    for (const unit of units) expect(convertUnit(convertUnit(7, unit, units[0]), units[0], unit)).toBeCloseTo(7, 6);
});
