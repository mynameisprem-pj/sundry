import {
  FileLock,
  KeyRound,
  Link2,
  MessageSquareLock,
  ShieldQuestionMark,
  WholeWord,
} from "lucide-react";
import type { ToolEntry } from "../types";

export const privacyTools: ToolEntry[] = [
  {
    slug: "password-generator",
    name: "Password generator",
    summary: "Make strong random passwords.",
    icon: KeyRound,
    keywords: "random secure strong create",
    load: () => import("./password-generator"),
  },
  {
    slug: "password-strength",
    name: "Password checker",
    summary: "See how strong it is, and if it has leaked.",
    icon: ShieldQuestionMark,
    keywords: "strength test leaked breach pwned hacked",
    network: "Strength is checked here. The leak check sends 5 characters of a scrambled hash to Have I Been Pwned, never the password.",
    load: () => import("./password-strength"),
  },
  {
    slug: "passphrase-generator",
    name: "Passphrase generator",
    summary: "Random words that are easy to remember.",
    icon: WholeWord,
    keywords: "diceware words password memorable",
    load: () => import("./passphrase-generator"),
  },
  {
    slug: "encrypt-file",
    name: "Lock a file",
    summary: "Encrypt any file with a password.",
    icon: FileLock,
    keywords: "encrypt decrypt protect secure aes password",
    accepts: ["any"],
    load: () => import("./encrypt-file"),
  },
  {
    slug: "encrypt-text",
    name: "Lock a message",
    summary: "Encrypt text to send it safely.",
    icon: MessageSquareLock,
    keywords: "encrypt decrypt secret aes message",
    load: () => import("./encrypt-text"),
  },
  {
    slug: "clean-link",
    name: "Clean a link",
    summary: "Remove tracking from a web address.",
    icon: Link2,
    keywords: "tracking utm fbclid url remove shorten privacy",
    accepts: ["url"],
    load: () => import("./clean-link"),
  },
];
