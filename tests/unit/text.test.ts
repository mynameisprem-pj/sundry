import { describe, expect, it } from "vitest";
import { decodeBase64, encodeBase64 } from "@/lib/base64";
import { closedSite } from "@/lib/closed-sites";
import { contrast, hexToRgb, hslToRgb, rgbToHex, rgbToHsl } from "@/lib/colour";
import { jsonToTypes, parseJson } from "@/lib/json";
import { cleanLink } from "@/lib/links";
import { fromMorse, toMorse } from "@/lib/morse";
import { parsePages } from "@/lib/page-ranges";
import { qrContent, type QrFields } from "@/lib/qr";
import { cases, characters, slugify, textStats } from "@/lib/text";
import { youtubeId } from "@/lib/youtube";

describe("text", () => {
  it("counts words in any language", () => {
    expect(textStats("Don't panic. It's fine!")).toMatchObject({ words: 4, sentences: 2 });
    expect(textStats("नमस्ते दुनिया").words).toBe(2);
    expect(textStats("")).toMatchObject({ words: 0, lines: 0, paragraphs: 0 });
  });
  it("changes case", () => {
    expect(cases.camel("hello big world")).toBe("helloBigWorld");
    expect(cases.snake("helloBigWorld")).toBe("hello_big_world");
    expect(cases.title("the lord of the rings")).toBe("The Lord of the Rings");
  });
  it("makes slugs", () => expect(slugify("Café & Crème, Fresh!")).toBe("cafe-and-creme-fresh"));
  it("keeps emoji whole", () => expect(characters("👨‍👩‍👧a")).toHaveLength(2));
});

describe("codes", () => {
  it("round trips Morse", () => expect(fromMorse(toMorse("SOS 123")).toUpperCase()).toBe("SOS 123"));
  it("round trips Base64", () => {
    expect(decodeBase64(encodeBase64("Hi 👋 नमस्ते"))).toBe("Hi 👋 नमस्ते");
    expect(encodeBase64("??>>", true)).not.toMatch(/[+/=]/);
  });
  it("escapes Wi-Fi names in QR codes", () => {
    const fields = { kind: "wifi", ssid: "A;B", password: "p:w", hidden: false } as QrFields;
    expect(qrContent(fields)).toBe("WIFI:T:WPA;S:A\\;B;P:p\\:w;;");
  });
});

describe("page ranges", () => {
  it.each([["1-3, 5", [1, 2, 3, 5]], ["8-", [8, 9, 10]], ["3-1", [3, 2, 1]], ["", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]]])("reads %s", (text, pages) => expect(parsePages(text, 10)).toEqual(pages));
  it.each(["11", "0", "two"])("refuses %s", (text) => expect(() => parsePages(text, 10)).toThrow());
});

describe("links", () => {
  it("drops trackers and keeps the rest", () => {
    expect(cleanLink("https://a.com/x?id=1&utm_source=n&fbclid=2")).toBe("https://a.com/x?id=1");
    expect(cleanLink("https://www.amazon.in/Some-Name/dp/B0ABCDEFGH/ref=sr_1?crid=1")).toBe("https://www.amazon.in/dp/B0ABCDEFGH");
  });
  it.each(["https://youtu.be/dQw4w9WgXcQ?t=3", "https://www.youtube.com/watch?v=dQw4w9WgXcQ", "https://youtube.com/shorts/dQw4w9WgXcQ"])("finds the id in %s", (link) => expect(youtubeId(link)).toBe("dQw4w9WgXcQ"));
  it("ignores other sites", () => expect(youtubeId("https://example.com/watch?v=dQw4w9WgXcQ")).toBeNull());
});

describe("closed sites", () => {
  it.each([["https://youtu.be/dQw4w9WgXcQ", "YouTube"], ["m.youtube.com/watch?v=dQw4w9WgXcQ", "YouTube"], ["https://www.instagram.com/reel/abc/", "Instagram"], ["https://fb.watch/abc", "Facebook"], ["https://vm.tiktok.com/x", "TikTok"]])("knows %s", (link, name) => expect(closedSite(link)?.name).toBe(name));
  it.each(["", "hello there", "https://example.com/youtube.com.mp4", "https://notyoutube.com/a", "https://youtube.com.evil.com/"])("leaves %s alone", (link) => expect(closedSite(link)).toBeNull());
});

describe("colours", () => {
  it("round trips through HSL", () => {
    const { r, g, b } = hexToRgb("#1e90ff");
    const { h, s, l } = rgbToHsl(r, g, b);
    const back = hslToRgb(h, s, l);
    for (const [x, y] of [[back.r, r], [back.g, g], [back.b, b]]) expect(Math.abs(x - y)).toBeLessThan(4);
    expect(rgbToHex(hexToRgb("#abc"))).toBe("#aabbcc");
  });
  it("measures contrast", () => expect(contrast(hexToRgb("#000"), hexToRgb("#fff"))).toBeCloseTo(21));
});

describe("json", () => {
  it("points at the broken line", () => expect(() => parseJson('{\n"a": 1,\n}')).toThrow(/line 3/));
  it("writes types with optional keys", () => {
    const types = jsonToTypes({ id: 1, orders: [{ sku: "a", qty: 1 }, { sku: "b" }], tags: [], "odd key": null });
    expect(types).toContain("orders: OrdersItem[]".replace("OrdersItem", "Order"));
    expect(types).toContain("qty?: number;");
    expect(types).toContain("tags: unknown[];");
    expect(types).toContain('"odd key": null;');
  });
  it("handles a list at the top", () => expect(jsonToTypes([{ a: 1 }])).toMatch(/export type Root = RootItem\[\];/));
});
