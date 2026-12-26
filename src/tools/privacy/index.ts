import {
  KeyRound,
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
];
