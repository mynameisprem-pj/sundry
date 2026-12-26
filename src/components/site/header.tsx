"use client";

import { usePathname } from "next/navigation";
import { site } from "@/lib/site";
import { GitHubMark } from "./github-mark";
import { Logo } from "./logo";
import { SearchBox } from "./search-box";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  const home = usePathname() === "/";
  return (
    <header className={`site-header ${home ? "on-hero" : ""}`}>
      <Logo />
      {!home && <SearchBox variant="bar" />}
      <nav aria-label="Site">
        <ThemeToggle />
        <a className="icon-button" href={site.github} target="_blank" rel="noreferrer" aria-label={`${site.author} on GitHub`}>
          <GitHubMark />
        </a>
      </nav>
    </header>
  );
}
