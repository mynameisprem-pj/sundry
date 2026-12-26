import { pickOne, randomInt, shuffle } from "./random";
import { PASSPHRASE_WORDS } from "./wordlist";

export const SETS = { lower: "abcdefghijklmnopqrstuvwxyz", upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", digits: "0123456789", symbols: "!@#$%^&*-_=+?" };

export function makePassword(length: number, use: { lower: boolean; upper: boolean; digits: boolean; symbols: boolean; clear: boolean }): string {
  const sets = (Object.keys(SETS) as (keyof typeof SETS)[]).filter((key) => use[key]).map((key) => (use.clear ? SETS[key].replace(/[Il1O0o]/g, "") : SETS[key]));
  if (!sets.length) throw new Error("Choose at least one kind of character.");
  const every = sets.join("");
  // One from each chosen kind, so strict sign-up forms accept it.
  const picked = sets.slice(0, length).map((set) => set[randomInt(set.length)]);
  while (picked.length < length) picked.push(every[randomInt(every.length)]);
  return shuffle(picked).join("");
}

export function makePassphrase(count: number, separator: string, capitals: boolean, digit: boolean): string {
  const words = Array.from({ length: count }, () => pickOne(PASSPHRASE_WORDS)).map((word) => (capitals ? word[0].toUpperCase() + word.slice(1) : word));
  if (digit) words[randomInt(words.length)] += randomInt(100);
  return words.join(separator);
}

const COMMON = /^(?:password|qwerty|letmein|admin|welcome|iloveyou|abc|monkey|dragon|football|india|love|user|test|pass|hello|login)/i;

/** A rough guess at how many tries a password would survive, in bits. */
export function estimateBits(password: string): { bits: number; advice: string[] } {
  const advice: string[] = [];
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/\d/.test(password)) pool += 10;
  if (/[^A-Za-z0-9]/.test(password)) pool += 33;
  let useful = 0;
  for (let i = 0; i < password.length; i++) {
    const step = password.charCodeAt(i) - password.charCodeAt(i - 1);
    const before = password.charCodeAt(i - 1) - password.charCodeAt(i - 2);
    const predictable = i > 1 && step === before && Math.abs(step) <= 1;
    useful += predictable ? 0.2 : 1;
  }
  if (useful < password.length * 0.8) advice.push("Avoid repeats and runs such as aaa or 1234.");
  let bits = useful * Math.log2(pool || 1);
  const plain = password.toLowerCase().replace(/[@4]/g, "a").replace(/0/g, "o").replace(/[$5]/g, "s").replace(/3/g, "e").replace(/1/g, "i");
  if (COMMON.test(plain)) {
    bits = Math.min(bits * 0.4, 25);
    advice.push("Avoid well-known words, even with swapped letters.");
  }
  if (/(19|20)\d\d/.test(password)) {
    bits -= 7;
    advice.push("Leave out years and birthdays.");
  }
  if (password.length < 12) advice.push("Make it longer. Four random words work well.");
  return { bits: Math.max(0, bits), advice };
}

export function timeToGuess(bits: number): string {
  // Ten billion tries a second, about what a serious attacker with stolen data manages.
  const seconds = 2 ** (bits - 1) / 1e10;
  const steps: [number, string][] = [[60, "seconds"], [3600, "minutes"], [86400, "hours"], [31557600, "days"], [3155760000, "years"]];
  if (seconds < 1) return "Less than a second";
  if (seconds > 3155760000) return "Centuries";
  const index = steps.findIndex(([limit]) => seconds < limit);
  return `About ${Math.ceil(seconds / (index ? steps[index - 1][0] : 1))} ${steps[index][1]}`;
}
