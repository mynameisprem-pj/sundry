import { Readable, Transform } from "node:stream";
import { hasMediaExtension, isMediaType, mediaName } from "@/lib/server/media-page";
import { requireSameOrigin, RequestError, safeRequest } from "@/lib/server/safe-request";

export const runtime = "nodejs";
export const maxDuration = 300;

const LIMIT = 500 * 1024 * 1024;

/** Passes one media file through as a download. Nothing is stored. */
export async function GET(request: Request) {
  try {
    requireSameOrigin(request);
    const { url, status, headers, body } = await safeRequest(new URL(request.url).searchParams.get("url") ?? "", { signal: request.signal, timeout: 20_000 });
    const type = (headers["content-type"] ?? "").split(";")[0].trim().toLowerCase();
    const size = Number(headers["content-length"]) || 0;
    const isMedia = isMediaType(type) || (type === "application/octet-stream" && hasMediaExtension(url));
    if (status !== 200 || !isMedia || size > LIMIT) {
      body.destroy();
      if (size > LIMIT) throw new RequestError("That file is over 500 MB, which is more than this tool can pass on.", 413);
      throw new RequestError("That link is no longer a video or sound file.", 422);
    }
    let sent = 0;
    const limiter = new Transform({
      transform(chunk: Buffer, _, done) {
        sent += chunk.length;
        done(sent > LIMIT ? new Error("Too large") : null, chunk);
      },
    });
    body.on("error", (error) => limiter.destroy(error));
    limiter.on("close", () => body.destroy());
    return new Response(Readable.toWeb(body.pipe(limiter)) as ReadableStream, {
      headers: {
        "content-type": type,
        "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(mediaName(url, type))}`,
        "content-security-policy": "default-src 'none'; sandbox",
        "cache-control": "no-store",
        ...(size && { "content-length": String(size) }),
      },
    });
  } catch (error) {
    const known = error instanceof RequestError;
    return new Response(known ? error.message : "The download failed.", { status: known ? error.status : 500 });
  }
}
