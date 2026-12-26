import {
  ArrowRightLeft,
  Braces,
  Code,
} from "lucide-react";
import type { ToolEntry } from "../types";

export const developerTools: ToolEntry[] = [
  {
    slug: "json-formatter",
    name: "JSON formatter",
    summary: "Tidy, check, sort or minify JSON.",
    icon: Braces,
    keywords: "beautify pretty print validate minify validator viewer",
    accepts: ["json"],
    load: () => import("./json-formatter"),
  },
  {
    slug: "code-formatter",
    name: "Code formatter",
    summary: "Tidy JavaScript, HTML, CSS and more.",
    icon: Code,
    keywords: "beautify prettier javascript typescript html css scss markdown",
    accepts: ["text"],
    load: () => import("./code-formatter"),
  },
  {
    slug: "base64-text",
    name: "Base64 encode and decode",
    summary: "Turn text into Base64 and back.",
    icon: ArrowRightLeft,
    keywords: "encoder decoder",
    accepts: ["text"],
    load: () => import("./base64-text"),
  },
];
