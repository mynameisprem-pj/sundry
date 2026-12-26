type Change = (text: string) => string;

/** Shifts plain letters to a styled block of Unicode. Some letters live elsewhere, listed in fixes. */
const alphabet = (upper: number, lower: number, digit?: number, fixes: Record<string, string> = {}): Change => (text) =>
  [...text]
    .map((c) => {
      if (fixes[c]) return fixes[c];
      if (c >= "A" && c <= "Z") return String.fromCodePoint(upper + c.charCodeAt(0) - 65);
      if (c >= "a" && c <= "z") return String.fromCodePoint(lower + c.charCodeAt(0) - 97);
      if (digit && c >= "0" && c <= "9") return String.fromCodePoint(digit + Number(c));
      return c;
    })
    .join("");

const combine = (mark: string): Change => (text) => [...text].map((c) => (c === "\n" ? c : c + mark)).join("");
const SMALL_CAPS = "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ";
const FLIPPED: Record<string, string> = Object.fromEntries([..."abcdefghijklmnopqrstuvwxyz.,!?'\"()[]_&1234567890"].map((c, i) => [c, [..."ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz˙'¡¿,„)(][‾⅋ƖᄅƐㄣϛ9ㄥ860"][i]]));

export const fancyStyles: Record<string, Change> = {
  Bold: alphabet(0x1d5d4, 0x1d5ee, 0x1d7ec),
  Italic: alphabet(0x1d608, 0x1d622),
  "Bold serif": alphabet(0x1d400, 0x1d41a, 0x1d7ce),
  Script: alphabet(0x1d4d0, 0x1d4ea),
  Gothic: alphabet(0x1d56c, 0x1d586),
  Outline: alphabet(0x1d538, 0x1d552, 0x1d7d8, { C: "ℂ", H: "ℍ", N: "ℕ", P: "ℙ", Q: "ℚ", R: "ℝ", Z: "ℤ" }),
  Typewriter: alphabet(0x1d670, 0x1d68a, 0x1d7f6),
  Bubbles: alphabet(0x24b6, 0x24d0, undefined, Object.fromEntries([..."0123456789"].map((c, i) => [c, "⓪①②③④⑤⑥⑦⑧⑨"[i]]))),
  Squares: (text) => alphabet(0x1f130, 0x1f130)(text),
  Wide: alphabet(0xff21, 0xff41, 0xff10),
  "Small caps": (text) => [...text].map((c) => (c >= "a" && c <= "z" ? [...SMALL_CAPS][c.charCodeAt(0) - 97] : c)).join(""),
  "Upside down": (text) => [...text.toLowerCase()].reverse().map((c) => FLIPPED[c] ?? c).join(""),
  Strikethrough: combine("\u0336"),
  Underline: combine("\u0332"),
};
