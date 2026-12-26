export type HashName = "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512";

export const toHexString = (bytes: ArrayBuffer | Uint8Array) => Array.from(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");

export const hashBytes = async (data: BufferSource, name: HashName) => toHexString(await crypto.subtle.digest(name, data));
export const hashText = (text: string, name: HashName) => hashBytes(new TextEncoder().encode(text), name);

/** MD5 is only here for checking old downloads. It is not safe for passwords. */
export function md5(input: Uint8Array): string {
  const shifts = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  const table = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32));
  const padded = new Uint8Array((((input.length + 8) >> 6) + 1) * 64);
  padded.set(input);
  padded[input.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, (input.length * 8) >>> 0, true);
  view.setUint32(padded.length - 4, Math.floor(input.length / 2 ** 29), true);
  let [a0, b0, c0, d0] = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476];
  for (let block = 0; block < padded.length; block += 64) {
    let [a, b, c, d] = [a0, b0, c0, d0];
    for (let i = 0; i < 64; i++) {
      const round = i >> 4;
      const f = round === 0 ? (b & c) | (~b & d) : round === 1 ? (d & b) | (~d & c) : round === 2 ? b ^ c ^ d : c ^ (b | ~d);
      const g = round === 0 ? i : round === 1 ? (5 * i + 1) % 16 : round === 2 ? (3 * i + 5) % 16 : (7 * i) % 16;
      const sum = (a + f + table[i] + view.getUint32(block + g * 4, true)) >>> 0;
      const shift = shifts[round * 4 + (i % 4)];
      [a, d, c, b] = [d, c, b, (b + ((sum << shift) | (sum >>> (32 - shift)))) >>> 0];
    }
    a0 = (a0 + a) >>> 0;
    b0 = (b0 + b) >>> 0;
    c0 = (c0 + c) >>> 0;
    d0 = (d0 + d) >>> 0;
  }
  const out = new DataView(new ArrayBuffer(16));
  [a0, b0, c0, d0].forEach((word, i) => out.setUint32(i * 4, word, true));
  return toHexString(out.buffer);
}

const MAGIC = new TextEncoder().encode("SUNDRY1");
const ROUNDS = 600_000;

async function deriveKey(password: string, salt: Uint8Array<ArrayBuffer>) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: ROUNDS }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

/** AES-256-GCM with a key made from the password. Layout: magic, 16-byte salt, 12-byte nonce, data. */
export async function encryptBytes(data: Uint8Array<ArrayBuffer>, password: string): Promise<Uint8Array<ArrayBuffer>> {
  if (!password) throw new Error("Choose a password first.");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await deriveKey(password, salt), data));
  const out = new Uint8Array(MAGIC.length + 28 + sealed.length);
  out.set(MAGIC);
  out.set(salt, MAGIC.length);
  out.set(iv, MAGIC.length + 16);
  out.set(sealed, MAGIC.length + 28);
  return out;
}

export const isEncrypted = (data: Uint8Array) => data.length >= MAGIC.length + 44 && MAGIC.every((byte, i) => data[i] === byte);

export async function decryptBytes(data: Uint8Array<ArrayBuffer>, password: string): Promise<Uint8Array<ArrayBuffer>> {
  if (!isEncrypted(data)) throw new Error("This was not locked with Sundry, or part of it is missing.");
  const start = MAGIC.length;
  try {
    const key = await deriveKey(password, data.slice(start, start + 16));
    return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: data.slice(start + 16, start + 28) }, key, data.slice(start + 28)));
  } catch {
    throw new Error("That password is wrong, or the contents were changed.");
  }
}
