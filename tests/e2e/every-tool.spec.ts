import { expect, test } from "@playwright/test";
import { readdirSync } from "node:fs";
import path from "node:path";
import { sampleFor, watch } from "./helpers";

const root = path.join(__dirname, "../../src/tools");
const slugs = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .flatMap(({ name }) => readdirSync(path.join(root, name)))
  .filter((file) => file.endsWith(".tsx"))
  .map((file) => file.replace(".tsx", ""));

// These explain, correctly, that the sample is not what they need.
const picky = new Set(["heic-to-jpg", "qr-code-scanner"]);

for (const slug of slugs) {
  test(`${slug} opens and takes a file`, async ({ page }) => {
    const problems = watch(page);
    await page.goto(`/tools/${slug}`);
    const tool = page.getByTestId("tool");
    await expect(tool).toBeVisible();
    await expect(tool).not.toBeEmpty();
    const input = tool.locator('input[type="file"]').first();
    if (await input.count()) {
      const sample = sampleFor((await input.getAttribute("accept")) ?? "");
      await input.setInputFiles((await input.getAttribute("multiple")) !== null ? [sample, sample] : sample);
      await expect(tool.locator(".drop:not(.compact)").first()).toBeHidden({ timeout: 15_000 }).catch(() => {});
      await page.waitForTimeout(700);
      await expect(tool.locator(".error-note")).toHaveCount(picky.has(slug) ? 1 : 0);
    }
    for (const width of [1280, 360]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `sideways scroll at ${width}px`).toBeLessThanOrEqual(0);
    }
    expect(problems).toEqual([]);
  });
}
