export function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

/** Accepts normal and URL-safe Base64, with or without padding. */
export function base64ToBytes(text: string): Uint8Array<ArrayBuffer> {
  const clean = text.replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
  try {
    return Uint8Array.from(atob(clean), (c) => c.charCodeAt(0));
  } catch {
    throw new Error("This is not valid Base64. Check that all of it was copied.");
  }
}

export const encodeBase64 = (text: string, urlSafe = false) => {
  const plain = bytesToBase64(new TextEncoder().encode(text));
  return urlSafe ? plain.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : plain;
};
export const decodeBase64 = (text: string) => new TextDecoder().decode(base64ToBytes(text));
