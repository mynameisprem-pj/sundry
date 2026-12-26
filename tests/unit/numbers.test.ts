import { describe, expect, it } from "vitest";
import { compound, futureOfDeposits, monthlyPayment, schedule } from "@/lib/finance";
import { addFractions, divideFractions, multiplyFractions, parseFraction, showFraction } from "@/lib/fraction";
import { fromRoman, inWords, parseBase, toRoman } from "@/lib/numbers";
import { gcd, primeFactors, summarise } from "@/lib/statistics";
import { describeSubnet } from "@/lib/subnet";

describe("finance", () => {
  it("matches a known loan", () => {
    expect(monthlyPayment(100_000, 6, 360)).toBeCloseTo(599.55, 2);
    expect(monthlyPayment(1200, 0, 12)).toBe(100);
  });
  it("compounds", () => {
    expect(compound(1000, 10, 2, 1)).toBeCloseTo(1210);
    expect(futureOfDeposits(100, 0, 12)).toBe(1200);
  });
  it("pays a loan off completely", () => {
    expect(JSON.stringify(schedule(10_000, 9, 12))).not.toContain("NaN");
  });
});

describe("numbers", () => {
  it.each([[1994, "MCMXCIV"], [2026, "MMXXVI"], [3999, "MMMCMXCIX"], [4, "IV"]])("%i in Roman numerals", (value, roman) => {
    expect(toRoman(value)).toBe(roman);
    expect(fromRoman(roman)).toBe(value);
  });
  it("refuses bad numerals", () => expect(() => fromRoman("IIII")).toThrow());
  it("reads other bases without losing digits", () => {
    expect(parseBase("ff", 16)).toBe(255n);
    expect(parseBase("FFFFFFFFFFFFFFFF", 16)).toBe(18446744073709551615n);
    expect(() => parseBase("12", 2)).toThrow();
  });
  it("writes numbers in words", () => {
    expect(inWords(1_234_567n, "international").toLowerCase()).toMatch(/one million/);
    expect(inWords(1_234_567n, "indian").toLowerCase()).toMatch(/twelve lakh thirty-four thousand/);
    expect(inWords(0n, "indian").toLowerCase()).toBe("zero");
  });
});

describe("fractions", () => {
  const f = parseFraction;
  it("does exact sums", () => {
    expect(showFraction(addFractions(f("1/3"), f("1/6")))).toBe("1/2");
    expect(showFraction(multiplyFractions(f("1 1/2"), f("0.5")))).toBe("3/4");
    expect(showFraction(divideFractions(f("-3/4"), f("1/4")))).toBe("-3");
    expect(showFraction(f("7/2"), true)).toBe("3 1/2");
  });
  it("refuses zero at the bottom", () => expect(() => f("1/0")).toThrow());
});

describe("statistics", () => {
  it("summarises", () => expect(summarise([2, 4, 4, 4, 5, 5, 7, 9])).toMatchObject({ mean: 5, median: 4.5, modes: [4], deviation: 2 }));
  it("factors", () => {
    expect(primeFactors(360)).toEqual([2, 2, 2, 3, 3, 5]);
    expect(gcd(48n, 36n)).toBe(12n);
  });
});

describe("subnets", () => {
  it("splits a range", () => expect(describeSubnet("192.168.1.10/24")).toMatchObject({ network: "192.168.1.0", broadcast: "192.168.1.255", first: "192.168.1.1", last: "192.168.1.254", usable: 254, mask: "255.255.255.0" }));
  it("handles the edges", () => {
    expect(describeSubnet("10.0.0.0/31").usable).toBe(2);
    expect(describeSubnet("8.8.8.8/32").first).toBe("8.8.8.8");
    expect(describeSubnet("1.2.3.4/0")).toMatchObject({ network: "0.0.0.0", mask: "0.0.0.0" });
    expect(() => describeSubnet("300.1.1.1/8")).toThrow();
  });
});
