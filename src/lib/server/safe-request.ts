import { lookup as dnsLookup } from "node:dns";
import http from "node:http";
import https from "node:https";
import { BlockList, isIP, type LookupFunction } from "node:net";

/** Addresses that are not on the public internet. Reaching them would expose private systems. */
const blocked = new BlockList();
for (const [address, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
] as const) {
  blocked.addSubnet(address, prefix, "ipv4");
}

export function isPublicAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 4) return !blocked.check(address, "ipv4");
  // Only global unicast. This also rules out loopback, private and IPv4-mapped forms.
  if (family === 6) {
    const first = parseInt(address.split(":")[0] || "0", 16);
    const second = parseInt(address.split(":")[1] || "0", 16);
    const global = first >= 0x2000 && first <= 0x3fff;
    // 2001:0000::/23 and 2001:db8::/32 are special purpose, 2002::/16 wraps IPv4 addresses.
    return global && first !== 0x2002 && !(first === 0x2001 && (second < 0x200 || second === 0xdb8));
  }
  return false;
}

export class RequestError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

export interface SafeOptions {
  method?: "GET" | "HEAD";
  timeout?: number;
  signal?: AbortSignal;
  /** Replaced in tests, which talk to a local server. */
  isAllowed?: (address: string) => boolean;
}

export interface SafeResponse {
  url: URL;
  status: number;
  headers: http.IncomingHttpHeaders;
  body: http.IncomingMessage;
}

export function parsePublicUrl(value: string): URL {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    throw new RequestError("That is not a complete link. It should start with https://");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new RequestError("Only http and https links work here.");
  if (url.username || url.password) throw new RequestError("Links that contain a password are not allowed.");
  return url;
}

function send(url: URL, options: SafeOptions): Promise<http.IncomingMessage> {
  const isAllowed = options.isAllowed ?? isPublicAddress;
  const refuse = () => new RequestError("That address is not on the public internet.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host) && !isAllowed(host)) return Promise.reject(refuse());

  // The check runs on the exact address the socket connects to, so a name
  // cannot pass the check and then resolve to somewhere else.
  const lookup: LookupFunction = (name, lookupOptions, callback) => {
    dnsLookup(name, { ...lookupOptions, all: true }, (error, addresses) => {
      if (error) return callback(error, "", 0);
      const safe = addresses.filter(({ address }) => isAllowed(address));
      if (!safe.length || safe.length !== addresses.length) return callback(refuse() as NodeJS.ErrnoException, "", 0);
      if (lookupOptions.all) return (callback as unknown as (error: null, all: typeof safe) => void)(null, safe);
      callback(null, safe[0].address, safe[0].family);
    });
  };

  return new Promise((resolve, reject) => {
    const request = (url.protocol === "https:" ? https : http).request(
      url,
      {
        method: options.method ?? "GET",
        lookup,
        signal: options.signal,
        timeout: options.timeout ?? 10_000,
        headers: { "user-agent": "Mozilla/5.0 (compatible; Sundry)", accept: "*/*", "accept-encoding": "identity" },
      },
      resolve,
    );
    request.on("timeout", () => request.destroy(new RequestError("That site took too long to answer.", 504)));
    request.on("error", (error) => reject(error instanceof RequestError ? error : new RequestError("That site could not be reached.", 502)));
    request.end();
  });
}

/** Fetches a link a visitor typed, following redirects and refusing private addresses at every step. */
export async function safeRequest(value: string | URL, options: SafeOptions = {}): Promise<SafeResponse> {
  let url = parsePublicUrl(String(value));
  for (let hop = 0; hop < 6; hop++) {
    const body = await send(url, options);
    const status = body.statusCode ?? 502;
    if (status < 300 || status >= 400 || !body.headers.location) return { url, status, headers: body.headers, body };
    body.destroy();
    url = parsePublicUrl(new URL(body.headers.location, url).href);
  }
  throw new RequestError("That link redirects too many times.", 502);
}

/** Reads at most this many bytes, then stops. */
export async function readText(body: AsyncIterable<Buffer> & { destroy?: () => void }, limit: number): Promise<string> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of body) {
    chunks.push(chunk);
    size += chunk.length;
    if (size >= limit) break;
  }
  return Buffer.concat(chunks).subarray(0, limit).toString("utf8");
}

/** These routes serve this site's own pages, not other people's programs. */
export function requireSameOrigin(request: Request) {
  if (request.headers.get("sec-fetch-site") !== "same-origin") throw new RequestError("Open this from the Sundry website.", 403);
}
