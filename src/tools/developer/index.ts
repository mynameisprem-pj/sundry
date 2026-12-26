import {
  ArrowRightLeft,
  Braces,
  Code,
  Link,
  Ticket,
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
  {
    slug: "url-encoder",
    name: "URL encode and decode",
    summary: "Make text safe for a web address.",
    icon: Link,
    keywords: "percent escape encoder decoder uri query",
    accepts: ["text", "url"],
    load: () => import("./url-encoder"),
  },
  {
    slug: "jwt-decoder",
    name: "JWT decoder",
    summary: "Read what is inside a token.",
    icon: Ticket,
    keywords: "json web token auth claims expiry",
    accepts: ["text"],
    load: () => import("./jwt-decoder"),
  },
];
