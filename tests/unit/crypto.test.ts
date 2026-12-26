import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { decryptBytes, encryptBytes, hashText, isEncrypted, md5 } from "@/lib/crypto";
import { detectPitch, noteFor } from "@/lib/pitch";
import { uuidV7 } from "@/lib/uuid";

const bytes = (text: string) => new TextEncoder().encode(text);

describe("hashes", () => {
  it("matches Node for every length around a block", async () => {
    for (let size = 0; size < 130; size++) {
      const text = "a".repeat(size);
      expect(md5(bytes(text))).toBe(createHash("md5").update(text).digest("hex"));
    }
    expect(await hashText("abc", "SHA-256")).toBe(createHash("sha256").update("abc").digest("hex"));
  });
});

describe("encryption", () => {
  it("opens with the right password only", async () => {
    const locked = await encryptBytes(bytes("secret"), "right");
    expect(isEncrypted(locked)).toBe(true);
    expect(new TextDecoder().decode(await decryptBytes(locked, "right"))).toBe("secret");
    await expect(decryptBytes(locked, "wrong")).rejects.toThrow();
  });
  it("notices tampering", async () => {
    const locked = await encryptBytes(bytes("secret"), "right");
    locked[locked.length - 1] ^= 1;
    await expect(decryptBytes(locked, "right")).rejects.toThrow();
  });
});

it("makes sortable UUIDs", () => {
  expect(uuidV7()).toMatch(/^[\da-f]{8}-[\da-f]{4}-7[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/);
  expect(uuidV7(1000) < uuidV7(2000)).toBe(true);
});

describe("pitch", () => {
  it.each([82.41, 110, 440, 659.25])("hears %f Hz", (frequency) => {
    const samples = Float32Array.from({ length: 4096 }, (_, i) => 0.4 * Math.sin((2 * Math.PI * frequency * i) / 44100) + 0.2 * Math.sin((4 * Math.PI * frequency * i) / 44100));
    expect(Math.abs(1200 * Math.log2(detectPitch(samples, 44100)! / frequency))).toBeLessThan(5);
  });
  it("hears nothing in silence", () => expect(detectPitch(new Float32Array(4096), 44100)).toBeNull());
  it("names notes", () => expect(noteFor(440)).toEqual({ name: "A", octave: 4, cents: 0 }));
});
