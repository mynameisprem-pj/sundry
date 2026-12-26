import { describe, expect, it } from "vitest";
import { searchTools } from "@/lib/search";
import { categories } from "@/tools/categories";
import { getTool, tools } from "@/tools/registry";

const find = (query: string, count = 3) => searchTools(tools, query, count).map((tool) => tool.slug);

describe("registry", () => {
  it("has unique, well-formed entries", () => {
    expect(new Set(tools.map((tool) => tool.slug)).size).toBe(tools.length);
    for (const tool of tools) {
      expect(tool.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(tool.summary.length, tool.slug).toBeLessThan(80);
      expect(tool.icon, tool.slug).toBeTruthy();
    }
  });
  it("has tools in every category", () => {
    for (const { id } of categories) expect(tools.filter((tool) => tool.category === id).length, id).toBeGreaterThan(4);
  });
  it("looks tools up by slug", () => {
    expect(getTool("crop-image")?.name).toBeTruthy();
    expect(getTool("nope")).toBeUndefined();
  });
});

describe("search", () => {
  it.each([
    ["crop", "crop-image"],
    ["crop a photo", "crop-image"],
    ["paste image", "paste-image"],
    ["merge pdf", "merge-pdf"],
    ["combine pdf files", "merge-pdf"],
    ["download video", "video-downloader"],
    ["video to mp3", "video-to-mp3"],
    ["remove background", "remove-background"],
    ["qr code", "qr-code-generator"],
    ["emi", "emi-calculator"],
    ["bmi", "bmi-calculator"],
    ["password", "password-generator"],
    ["json", "json-formatter"],
    ["heic to jpg", "heic-to-jpg"],
    ["compress image", "compress-image"],
    ["word count", "word-counter"],
    ["gst", "gst-calculator"],
    ["ocr", "image-to-text"],
  ])("finds %s", (query, slug) => {
    expect(getTool(slug), slug).toBeTruthy();
    expect(find(query)).toContain(slug);
  });
  it("forgives a typo", () => {
    expect(find("comprss image")).toContain("compress-image");
    expect(find("pasword")).toContain("password-generator");
  });
  it("does not guess when there are real matches", () => {
    expect(find("crop", 20)).not.toContain("cron-explainer");
    expect(find("crop", 20)).not.toContain("mic-test");
  });
  it("returns nothing for nonsense", () => {
    expect(find("zzqqxx")).toEqual([]);
  });
});

it("understands plain words", () => {
  expect(find("make photo smaller")).toContain("compress-image");
  expect(find("make video smaller")).toContain("compress-video");
});
