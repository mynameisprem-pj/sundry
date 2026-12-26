import { site } from "@/lib/site";
import { GitHubMark } from "./github-mark";

export const Footer = () => (
  <footer className="site-footer">
    <p>
      Free to use, no account needed. Your pins and lists stay in this browser.
    </p>
    <a href={site.github} target="_blank" rel="noreferrer">
      <GitHubMark />
      Made by {site.author}
    </a>
  </footer>
);
