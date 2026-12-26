import { NextResponse } from "next/server";
import { findMedia, isMediaType, mediaName, type MediaItem } from "@/lib/server/media-page";
import { parsePublicUrl, readText, requireSameOrigin, RequestError, safeRequest } from "@/lib/server/safe-request";

export const runtime = "nodejs";
export const maxDuration = 30;

const CLOSED = /(^|\.)(youtube\.com|youtu\.be|netflix\.com|primevideo\.com|hotstar\.com|instagram\.com|facebook\.com|fb\.watch|tiktok\.com|spotify\.com)$/i;

const typeOf = (value = "") => value.split(";")[0].trim().toLowerCase();

async function describe(link: string): Promise<MediaItem | null> {
  try {
    let answer = await safeRequest(link, { method: "HEAD", timeout: 6000 });
    answer.body.destroy();
    // Some servers refuse HEAD. Ask properly and hang up after the headers.
    if (answer.status >= 400) {
      answer = await safeRequest(link, { timeout: 6000 });
      answer.body.destroy();
    }
    const { url, status, headers } = answer;
    const type = typeOf(headers["content-type"]);
    if (status >= 400 || !isMediaType(type)) return null;
    return { url: link, name: mediaName(url, type), type, size: Number(headers["content-length"]) || undefined };
  } catch {
    return null;
  }
}

/** Says which media files a link leads to. */
export async function GET(request: Request) {
  try {
    requireSameOrigin(request);
    const url = parsePublicUrl(new URL(request.url).searchParams.get("url") ?? "");
    if (CLOSED.test(url.hostname)) throw new RequestError("This site does not allow downloads, so its videos cannot be saved here.", 422);

    const page = await safeRequest(url);
    const type = typeOf(page.headers["content-type"]);
    if (page.status >= 400) {
      page.body.destroy();
      throw new RequestError(`That site answered with an error (${page.status}).`, 502);
    }
    if (isMediaType(type)) {
      page.body.destroy();
      const size = Number(page.headers["content-length"]) || undefined;
      return NextResponse.json({ items: [{ url: url.href, name: mediaName(page.url, type), type, size }] satisfies MediaItem[] });
    }
    if (type !== "text/html" && type !== "application/xhtml+xml") {
      page.body.destroy();
      throw new RequestError("That link is not a video, a sound or a web page.", 422);
    }
    const html = await readText(page.body, 3_000_000);
    const items = (await Promise.all(findMedia(html, page.url).map(describe))).filter((item) => item !== null);
    if (!items.length) throw new RequestError("No open video was found on that page. Try the direct link to the file.", 404);
    return NextResponse.json({ items });
  } catch (error) {
    const known = error instanceof RequestError;
    return NextResponse.json({ error: known ? error.message : "Something went wrong while reading that link." }, { status: known ? error.status : 500 });
  }
}
