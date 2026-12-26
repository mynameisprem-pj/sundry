import http from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { findMedia, mediaName } from "@/lib/server/media-page";
import { isPublicAddress, parsePublicUrl, readText, requireSameOrigin, safeRequest } from "@/lib/server/safe-request";

let server: http.Server;
let base = "";
beforeAll(async () => {
  server = http.createServer((request, response) => {
    if (request.url === "/loop") return response.writeHead(302, { location: "/loop" }).end();
    if (request.url === "/inside") return response.writeHead(302, { location: "http://10.0.0.1/secret" }).end();
    if (request.url === "/ok") return response.writeHead(302, { location: "/page" }).end();
    if (request.url === "/slow") return;
    response.end("hello world");
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => {
  server.closeAllConnections();
  server.close();
});
const local = { isAllowed: (address: string) => address === "127.0.0.1" };

describe("public address check", () => {
  it.each(["8.8.8.8", "1.1.1.1", "2606:4700:4700::1111"])("allows %s", (address) => expect(isPublicAddress(address)).toBe(true));
  it.each(["127.0.0.1", "10.1.2.3", "172.20.0.1", "192.168.0.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "255.255.255.255", "::1", "::", "fe80::1", "fd00::1", "::ffff:127.0.0.1", "64:ff9b::7f00:1", "2002:7f00:1::", "2001:db8::1", "nonsense"])("blocks %s", (address) =>
    expect(isPublicAddress(address)).toBe(false),
  );
});

describe("safeRequest", () => {
  it.each(["http://127.0.0.1/", "http://localhost/", "http://[::1]/", "http://2130706433/", "http://0x7f.1/", "http://169.254.169.254/latest/meta-data"])("refuses %s", async (url) => {
    await expect(safeRequest(url)).rejects.toThrow(/public internet|could not be reached/);
  });
  it.each(["file:///etc/passwd", "ftp://a.com", "http://user:pass@a.com", "hello"])("refuses %s", (url) => expect(() => parsePublicUrl(url)).toThrow());
  it("follows redirects", async () => {
    const answer = await safeRequest(`${base}/ok`, local);
    expect(answer.url.pathname).toBe("/page");
    expect(await readText(answer.body, 5)).toBe("hello");
  });
  it("checks the address again after a redirect", async () => {
    await expect(safeRequest(`${base}/inside`, local)).rejects.toThrow(/public internet/);
  });
  it("gives up on loops and slow sites", async () => {
    await expect(safeRequest(`${base}/loop`, local)).rejects.toThrow(/too many/);
    await expect(safeRequest(`${base}/slow`, { ...local, timeout: 100 })).rejects.toThrow(/too long/);
  });
  it("only answers this site's own pages", () => {
    expect(() => requireSameOrigin(new Request("https://a.com"))).toThrow();
  });
});

describe("findMedia", () => {
  it("reads tags, metadata and structured data", () => {
    const html = `<meta property="og:video" content="/a.mp4?x=1&amp;y=2"><video src='b.webm'></video><a href="c.mp3">c</a><a href="/about">no</a>
      <source src="live.m3u8"><video src="blob:https://x"></video><script>{"contentUrl":"https:\\/\\/cdn.com\\/d.mp4"}</script>`;
    expect(findMedia(html, new URL("https://site.com/post/"))).toEqual(["https://site.com/a.mp4?x=1&y=2", "https://site.com/post/b.webm", "https://site.com/post/c.mp3", "https://cdn.com/d.mp4"]);
  });
  it("makes safe names", () => {
    expect(mediaName(new URL("https://a.com/x/my%20clip.mp4"))).toBe("my clip.mp4");
    expect(mediaName(new URL("https://a.com/watch"), "audio/mpeg")).toBe("watch.mp3");
    expect(mediaName(new URL("https://a.com/a%2F..%2Fb.mp4"))).not.toContain("/");
  });
});
