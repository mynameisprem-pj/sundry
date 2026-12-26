export interface MediaItem {
  url: string;
  name: string;
  type: string;
  size?: number;
}

const EXTENSION = /\.(mp4|webm|mov|m4v|mkv|avi|ogv|mp3|m4a|wav|ogg|opus|flac|aac)$/i;

export const isMediaType = (type: string) => /^(video|audio)\//.test(type);
export const hasMediaExtension = (url: URL) => EXTENSION.test(url.pathname);

export function mediaName(url: URL, type = ""): string {
  let last = url.pathname.split("/").pop() ?? "";
  try {
    last = decodeURIComponent(last);
  } catch {
    // Keep the raw name when it is not valid encoding.
  }
  const clean = last.replace(/[^\p{L}\p{N}._ -]+/gu, "-").slice(-100) || "media";
  if (EXTENSION.test(clean)) return clean;
  const extension = { "audio/mpeg": "mp3", "video/quicktime": "mov", "audio/mp4": "m4a" }[type] ?? type.split("/")[1]?.replace(/[^a-z0-9]/g, "") ?? "mp4";
  return `${clean}.${extension}`;
}

const decode = (text: string) => text.replace(/&amp;/g, "&").replace(/&#x2F;/gi, "/").replace(/&#0?38;/g, "&").replace(/&quot;/g, '"');

const attribute = (tag: string, name: string) => {
  const match = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag);
  return match ? decode(match[1] ?? match[2] ?? match[3]) : "";
};

/** Finds media files that a page openly links to, in its tags, metadata or structured data. */
export function findMedia(html: string, base: URL): string[] {
  const found: string[] = [];
  for (const [tag] of html.matchAll(/<(?:video|audio|source|meta|a)\s[^>]*>/gi)) {
    if (/^<meta/i.test(tag)) {
      const key = attribute(tag, "property") || attribute(tag, "name");
      if (/^(og:(video|audio)(:url|:secure_url)?|twitter:player:stream)$/i.test(key)) found.push(attribute(tag, "content"));
    } else if (/^<a/i.test(tag)) {
      const href = attribute(tag, "href");
      if (EXTENSION.test(href.split(/[?#]/)[0])) found.push(href);
    } else found.push(attribute(tag, "src"));
  }
  for (const [, link] of html.matchAll(/"contentUrl"\s*:\s*"([^"]+)"/g)) found.push(link.replace(/\\\//g, "/"));

  const links = new Set<string>();
  for (const link of found) {
    if (!link || link.startsWith("blob:") || link.startsWith("data:")) continue;
    try {
      const url = new URL(link, base);
      if (/^https?:$/.test(url.protocol) && !/\.(m3u8|mpd)$/i.test(url.pathname)) links.add(url.href);
    } catch {
      // Skip a broken link.
    }
  }
  return [...links].slice(0, 12);
}
