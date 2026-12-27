import { describe, expect, it } from "vitest";
import { withTimeLeft } from "@/lib/progress";
import { bitrateFor, even, retime, smallerBitrate, steadyBitrate, type VideoInfo } from "@/lib/video";

const info = (over: Partial<VideoInfo> = {}): VideoInfo => ({ codec: "avc", width: 1920, height: 1080, frameRate: 30, bitrate: 12_000_000, ...over });

describe("bitrates", () => {
  it("gives bigger pictures more, but less for each pixel", () => {
    const small = bitrateFor({ width: 1280, height: 720, frameRate: 30 }, "medium");
    const large = bitrateFor({ width: 2560, height: 1440, frameRate: 30 }, "medium");
    expect(large).toBeGreaterThan(small * 2);
    expect(large).toBeLessThan(small * 4);
  });
  it("always makes a compressed video smaller, and stronger settings smaller still", () => {
    for (const bitrate of [40_000_000, 12_000_000, 5_000_000, 2_500_000]) {
      const [high, medium, low] = (["high", "medium", "low"] as const).map((quality) => smallerBitrate(info({ bitrate }), quality)!);
      expect(high).toBeLessThan(bitrate);
      expect(medium).toBeLessThan(high);
      expect(low).toBeLessThan(medium);
    }
  });
  it("says so when a video is already tiny", () => expect(smallerBitrate(info({ bitrate: 300_000 }), "medium")).toBeNull());
  it("does not blow up small files in other tools", () => expect(steadyBitrate(info({ bitrate: 2_000_000 }))).toBe(3_000_000));
  it("keeps sizes even", () => expect([641, 360, 1].map(even)).toEqual([642, 360, 2]));
});

it("drops frames nobody could see when speeding up", () => {
  const process = retime(4);
  const kept = Array.from({ length: 120 }, (_, i) => {
    const sample = { timestamp: i / 30, duration: 1 / 30, setTimestamp() {}, setDuration() {} };
    return process(sample as never);
  }).filter(Boolean);
  expect(kept.length).toBe(60);
});

it("estimates the time left once it can", () => {
  let time = 0;
  const said: string[] = [];
  const report = withTimeLeft((label) => said.push(label), () => time);
  for (let i = 0; i <= 10; i++) {
    report("Working", i / 10);
    time += 60_000;
  }
  expect(said[0]).toBe("Working");
  expect(said[1]).toBe("Working, about 9 min left:");
  expect(said[10]).toBe("Working, nearly done:");
});
