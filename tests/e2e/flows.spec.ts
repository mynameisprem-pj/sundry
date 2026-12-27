import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fixture } from "./helpers";

const tool = (page: Page) => page.getByTestId("tool");
const addFile = (page: Page, file: string | { name: string; mimeType: string; buffer: Buffer }, index = 0) => tool(page).locator('input[type="file"]').nth(index).setInputFiles(typeof file === "string" ? fixture(file) : file);
async function saved(page: Page, press: () => Promise<void>) {
  const waiting = page.waitForEvent("download");
  await press();
  const download = await waiting;
  return { name: download.suggestedFilename(), bytes: readFileSync(await download.path()) };
}
const pngSize = (bytes: Buffer) => [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];

test("search finds a tool and opens it with the keyboard", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("combobox").fill("crop a photo");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/tools/crop-image");
});

test("search answers sums and conversions", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("combobox").fill("5 kg to lb");
  await expect(page.getByText("11.0231 lb")).toBeVisible();
});

test("a picture pasted on the home page travels to the chosen tool", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("combobox")).toBeFocused();
  await page.evaluate((base64) => {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const data = new DataTransfer();
    data.items.add(new File([bytes], "shot.png", { type: "image/png" }));
    window.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
  }, readFileSync(fixture("sample.png")).toString("base64"));
  await page.getByRole("option", { name: /Paste image to download/ }).click();
  await expect(tool(page).getByTestId("outputs")).toBeVisible();
  const { bytes } = await saved(page, () => tool(page).getByRole("button", { name: "Download" }).click());
  expect(pngSize(bytes)).toEqual([640, 420]);
});

test("pasted JSON is recognised", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("combobox").fill('{"a":1}');
  await page.getByRole("option", { name: /JSON formatter/ }).click();
  await expect(tool(page).getByLabel("Formatted")).toHaveValue('{\n  "a": 1\n}');
});

test("crop saves exactly the size asked for", async ({ page }) => {
  await page.goto("/tools/crop-image");
  await addFile(page, "sample.png");
  await tool(page).getByLabel("Width").fill("200");
  await tool(page).getByLabel("Height").fill("100");
  await expect(async () => {
    const { bytes } = await saved(page, () => tool(page).getByRole("button", { name: "Download" }).click());
    expect(pngSize(bytes)).toEqual([200, 100]);
  }).toPass({ timeout: 10_000 });
});

test("PDF pages can be joined, locked and unlocked", async ({ page }) => {
  await page.goto("/tools/merge-pdf");
  await tool(page).locator('input[type="file"]').first().setInputFiles([fixture("sample.pdf"), fixture("sample.pdf")]);
  await tool(page).getByRole("button", { name: "Merge PDFs" }).click();
  const merged = await saved(page, () => tool(page).getByRole("button", { name: "Download" }).click());

  await page.goto("/tools/protect-pdf");
  await addFile(page, { name: "merged.pdf", mimeType: "application/pdf", buffer: merged.bytes });
  await tool(page).locator('input[type="password"], input[type="text"]').first().fill("open sesame");
  await tool(page).getByLabel("Same password again").fill("open sesame");
  await tool(page).getByRole("button", { name: "Lock PDF" }).click();
  const locked = await saved(page, () => tool(page).getByRole("button", { name: "Download" }).click());
  expect(locked.bytes.includes("/Encrypt")).toBe(true);

  await page.goto("/tools/pdf-to-text");
  await addFile(page, { name: "locked.pdf", mimeType: "application/pdf", buffer: locked.bytes });
  await tool(page).getByRole("button", { name: "Get the text" }).click();
  await expect(tool(page).getByRole("alert")).toContainText("Unlock PDF");

  await page.goto("/tools/unlock-pdf");
  await addFile(page, { name: "locked.pdf", mimeType: "application/pdf", buffer: locked.bytes });
  await tool(page).locator('input[type="password"], input[type="text"]').first().fill("open sesame");
  await tool(page).getByRole("button", { name: "Remove password" }).click();
  const unlocked = await saved(page, () => tool(page).getByRole("button", { name: "Download" }).click());
  expect(unlocked.bytes.includes("/Encrypt")).toBe(false);
});

test("a file can be encrypted and opened again", async ({ page }) => {
  await page.goto("/tools/encrypt-file");
  await addFile(page, "sample.csv");
  await tool(page).locator('input[type="password"], input[type="text"]').first().fill("correct horse");
  await tool(page).getByRole("button", { name: "Continue" }).click();
  const locked = await saved(page, () => tool(page).getByRole("button", { name: "Download" }).click());
  expect(locked.bytes.includes("Asha")).toBe(false);
  await page.reload();
  await addFile(page, { name: locked.name, mimeType: "application/octet-stream", buffer: locked.bytes });
  await tool(page).locator('input[type="password"], input[type="text"]').first().fill("correct horse");
  await tool(page).getByRole("button", { name: "Continue" }).click();
  await expect(tool(page).getByRole("alert")).toContainText("already locked");
  await tool(page).getByText("Open a locked file", { exact: true }).click();
  await tool(page).getByRole("button", { name: "Continue" }).click();
  const opened = await saved(page, () => tool(page).getByRole("button", { name: "Download" }).click());
  expect(opened.bytes.equals(readFileSync(fixture("sample.csv")))).toBe(true);
});

test("a QR code can be made and read back", async ({ page }) => {
  await page.goto("/tools/qr-code-generator");
  await tool(page).locator("textarea, input[type=text], input[type=url]").first().fill("https://example.com/menu");
  const code = await saved(page, () => tool(page).getByRole("button", { name: /PNG|Download/ }).first().click());
  await page.goto("/tools/qr-code-scanner");
  await addFile(page, { name: "code.png", mimeType: "image/png", buffer: code.bytes });
  await expect(tool(page)).toContainText("https://example.com/menu");
});

test("text is read from a picture", async ({ page }) => {
  await page.setContent('<p style="font:48px sans-serif;margin:40px;background:#fff">Bread and butter 42</p>');
  const buffer = await page.locator("p").screenshot();
  await page.goto("/tools/image-to-text");
  await addFile(page, { name: "note.png", mimeType: "image/png", buffer });
  await tool(page).getByRole("button", { name: "Read the text" }).click();
  await expect(tool(page).getByLabel("Result")).toHaveValue(/Bread and butter 42/, { timeout: 30_000 });
});

test("a video is trimmed on the device", async ({ page }) => {
  const outside: string[] = [];
  page.on("request", (request) => {
    if (!/^(http:\/\/localhost|blob:|data:)/.test(request.url())) outside.push(request.url());
  });
  await page.goto("/tools/trim-video");
  await addFile(page, "sample.mp4");
  await tool(page).getByLabel("End", { exact: true }).last().fill("1");
  await tool(page).getByRole("button", { name: /^Save .* clip$/ }).click();
  const clip = await saved(page, () => tool(page).getByRole("button", { name: "Download" }).click());
  expect(clip.bytes.subarray(4, 8).toString()).toBe("ftyp");
  const length = await page.evaluate(async (base64) => {
    const video = document.createElement("video");
    video.src = `data:video/mp4;base64,${base64}`;
    await new Promise((resolve, reject) => {
      video.onloadedmetadata = resolve;
      video.onerror = reject;
    });
    return video.duration;
  }, clip.bytes.toString("base64"));
  expect(length).toBeGreaterThan(0.85);
  expect(length).toBeLessThan(1.25);
  expect(outside).toEqual([]);
});

test("a PDF is signed with a drawn signature", async ({ page }) => {
  await page.goto("/tools/sign-pdf");
  await addFile(page, "sample.pdf");
  const pad = tool(page).getByLabel("Signature box");
  await pad.scrollIntoViewIfNeeded();
  const box = (await pad.boundingBox())!;
  await page.mouse.move(box.x + 30, box.y + 30);
  await page.mouse.down();
  await page.mouse.move(box.x + 150, box.y + 60, { steps: 6 });
  await page.mouse.up();
  await tool(page).locator("button.primary.wide").click();
  await expect(tool(page).getByTestId("outputs")).toContainText(".pdf");
});

test("a video gets a new sound", async ({ page }) => {
  await page.goto("/tools/replace-video-sound");
  await addFile(page, "sample.mp4");
  await addFile(page, "sample.mp3", 1);
  await tool(page).locator("button.primary.wide").click();
  await expect(tool(page).getByTestId("outputs")).toContainText(".mp4", { timeout: 30_000 });
});

for (const slug of ["voice-recorder", "webcam-recorder"]) {
  test(`${slug} records and saves`, async ({ page }) => {
    await page.goto(`/tools/${slug}`);
    await tool(page).locator("button.primary.wide").click();
    await page.waitForTimeout(1500);
    await tool(page).locator("button.primary").first().click();
    await expect(tool(page).getByTestId("outputs")).toBeVisible();
  });
}

for (const hardware of [true, false]) {
  test(`videos are changed ${hardware ? "with the video hardware" : "by FFmpeg when the browser has no video encoder"}`, async ({ page }) => {
    test.setTimeout(90_000);
    if (!hardware) await page.addInitScript(() => Reflect.deleteProperty(window, "VideoEncoder"));
    let ffmpeg = false;
    page.on("request", (request) => (ffmpeg ||= request.url().includes("ffmpeg-core.wasm")));
    const jobs = [
      ["rotate-video", 240, 320],
      ["resize-video", 720, 1280],
      ["video-speed", 320, 240],
      ["convert-video", 320, 240],
      ["trim-video", 320, 240],
      ["merge-videos", 1280, 720],
    ] as const;
    for (const [slug, width, height] of jobs) {
      ffmpeg = false;
      await page.goto(`/tools/${slug}`);
      const input = tool(page).locator('input[type="file"]').first();
      await input.setInputFiles(slug === "merge-videos" ? [fixture("sample.mp4"), fixture("sample.mp4")] : fixture("sample.mp4"));
      await tool(page).locator("button.primary.wide").click();
      const video = tool(page).getByTestId("outputs").locator("video");
      await expect(video).toBeVisible({ timeout: 30_000 });
      await expect.poll(() => video.evaluate((element: HTMLVideoElement) => [element.videoWidth, element.videoHeight])).toEqual([width, height]);
      const seconds = await video.evaluate((element: HTMLVideoElement) => element.duration);
      expect(seconds, slug).toBeCloseTo({ "video-speed": 1, "merge-videos": 4 }[slug as string] ?? 2, 0);
      const { bytes } = await saved(page, () => tool(page).getByRole("button", { name: "Download" }).click());
      expect(bytes.includes("mp4a"), `${slug} keeps its sound`).toBe(true);
      if (!hardware) expect(ffmpeg, `${slug} used FFmpeg`).toBe(true);
      else if (slug === "convert-video" || slug === "rotate-video") expect(ffmpeg, `${slug} did not need FFmpeg`).toBe(false);
    }
  });
}

test("theme and pins are remembered", async ({ page }) => {
  await page.goto("/tools/calculator");
  await page.getByRole("button", { name: "Pin", exact: true }).click();
  await page.locator(".theme-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator(".your-tools")).toContainText("Calculator");
});

test("the downloader refuses private addresses, closed sites and other callers", async ({ page, request }) => {
  await page.goto("/tools/video-downloader");
  const ask = (url: string) => page.evaluate(async (link) => (await fetch(`/api/media?url=${encodeURIComponent(link)}`)).json(), url);
  for (const url of ["http://localhost:3100/", "http://169.254.169.254/", "http://[::1]/", "http://10.0.0.1/a.mp4"]) expect((await ask(url)).error).toMatch(/public internet|could not be reached/);
  expect((await ask("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).error).toMatch(/does not allow/);
  expect((await ask("file:///etc/passwd")).error).toMatch(/http/);
  expect((await request.get("/api/media?url=https://example.com")).status()).toBe(403);
});

test("the downloader explains what to do for closed sites", async ({ page }) => {
  await page.goto("/tools/video-downloader");
  const link = tool(page).getByLabel("Link to a video, sound or page");
  await link.fill("https://www.instagram.com/reel/abc/");
  await expect(tool(page)).toContainText("Instagram does not let other sites save its videos");
  await expect(tool(page).getByRole("button", { name: "Save the thumbnail" })).toBeHidden();
  await link.fill("https://youtu.be/dQw4w9WgXcQ");
  await expect(tool(page)).toContainText("YouTube Studio");
  await tool(page).getByRole("button", { name: "Save the thumbnail" }).click();
  await expect(page).toHaveURL("/tools/youtube-thumbnail");
  await expect(tool(page).getByLabel("YouTube link")).toHaveValue("https://youtu.be/dQw4w9WgXcQ");
  await page.goto("/tools/video-downloader");
  await link.fill("https://example.com/clip.mp4");
  await expect(tool(page).getByRole("button", { name: "Find video" })).toBeVisible();
});

test("an unknown tool shows a helpful page", async ({ page }) => {
  const response = await page.goto("/tools/no-such-tool");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("link").first()).toBeVisible();
});
