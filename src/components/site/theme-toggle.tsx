"use client";

import { Moon, Sun } from "lucide-react";

/** Runs before the first paint so the page never flashes the wrong theme. */
export const themeScript = `try{var t=localStorage.getItem("sundry-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try {
      localStorage.setItem("sundry-theme", root.dataset.theme);
    } catch {
      // The choice lasts for this visit only.
    }
  }
  return (
    <button type="button" className="icon-button theme-toggle" onClick={toggle} aria-label="Switch between light and dark">
      <Moon aria-hidden />
      <Sun aria-hidden />
    </button>
  );
}
