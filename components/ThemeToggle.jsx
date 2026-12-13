"use client";

import { useEffect } from "react";

const themeKey = "rohan-portfolio-theme";

export default function ThemeToggle() {
  useEffect(() => {
    let theme = "light";
    try {
      theme = window.localStorage.getItem(themeKey)
        || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    } catch {
      theme = "light";
    }
    document.documentElement.dataset.theme = theme;
  }, []);

  function toggleTheme() {
    const root = document.documentElement;
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = nextTheme;
    try {
      window.localStorage.setItem(themeKey, nextTheme);
    } catch {
      // The selected theme remains active for this page even if storage is unavailable.
    }
  }

  return (
    <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label="Toggle color theme" title="Toggle color theme">
      <span className="theme-icon theme-icon-sun" aria-hidden="true">☼</span>
      <span className="theme-icon theme-icon-moon" aria-hidden="true">☾</span>
    </button>
  );
}