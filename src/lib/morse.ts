const CODE: Record<string, string> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--",
  N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
  "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-", "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
  ".": ".-.-.-", ",": "--..--", "?": "..--..", "'": ".----.", "!": "-.-.--", "/": "-..-.", "(": "-.--.", ")": "-.--.-", "&": ".-...",
  ":": "---...", ";": "-.-.-.", "=": "-...-", "+": ".-.-.", "-": "-....-", _: "..--.-", '"': ".-..-.", "@": ".--.-.",
};
const LETTERS = Object.fromEntries(Object.entries(CODE).map(([letter, code]) => [code, letter]));

export const looksLikeMorse = (text: string) => /^[\s.\-–—·•/|]+$/.test(text) && /[.\-–—·•]/.test(text);

export const toMorse = (text: string) =>
  text
    .toUpperCase()
    .trim()
    .split(/\s+/)
    .map((word) => [...word].map((c) => CODE[c]).filter(Boolean).join(" "))
    .filter(Boolean)
    .join(" / ");

export const fromMorse = (code: string) =>
  code
    .replace(/[·•]/g, ".")
    .replace(/[–—]/g, "-")
    .trim()
    .split(/\s*[/|\n]\s*|\s{3,}/)
    .map((word) => word.split(/\s+/).map((letter) => LETTERS[letter] ?? "�").join(""))
    .join(" ");
