import path from "node:path";
import type { Page } from "@playwright/test";

export const fixture = (name: string) => path.join(__dirname, "../fixtures", name);

/** Picks a sample file the input will take. */
export function sampleFor(accept: string): string {
  const order = [
    [/image\/\*|\.heic|png|jpe?g/, "sample.png"],
    [/svg/, "sample.svg"],
    [/pdf/, "sample.pdf"],
    [/gif/, "sample.gif"],
    [/video/, "sample.mp4"],
    [/audio/, "sample.mp3"],
    [/docx/, "sample.docx"],
    [/xlsx/, "sample.xlsx"],
    [/csv/, "sample.csv"],
    [/zip/, "sample.zip"],
  ] as const;
  return fixture(order.find(([pattern]) => pattern.test(accept))?.[1] ?? "sample.csv");
}

/** Collects everything that goes wrong in the page. */
export function watch(page: Page): string[] {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(`crash: ${error.message}`));
  page.on("console", (message) => {
    // The machine running the tests may be offline, and engines log their own progress.
    if (message.type() === "error" && !/Failed to load resource|net::ERR|INFO: |^\s*[WIE]\d{4} |OpenGL|Estimating/.test(message.text())) problems.push(message.text());
  });
  return problems;
}
