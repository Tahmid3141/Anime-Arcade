"use client";

import { useEffect, useState } from "react";
import { Contrast, Moon, Sun } from "lucide-react";

const themes = ["arcade-obsidian", "editorial-light", "high-contrast"] as const;
type Theme = (typeof themes)[number];

export function ThemeToggle({ defaultTheme = "arcade-obsidian" }: { defaultTheme?: Theme }) {
  const [theme, setTheme] = useState<Theme>(defaultTheme);
  useEffect(() => {
    const saved = localStorage.getItem("aa-theme") as Theme | null;
    const initial = saved && themes.includes(saved) ? saved : defaultTheme;
    setTheme(initial);
    document.documentElement.dataset.theme = initial;
  }, [defaultTheme]);
  function cycleTheme() {
    const next = themes[(themes.indexOf(theme) + 1) % themes.length];
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem("aa-theme", next);
  }
  const Icon = theme === "editorial-light" ? Sun : theme === "high-contrast" ? Contrast : Moon;
  return <button className="icon-button" type="button" onClick={cycleTheme} aria-label={`Change theme. Current theme: ${theme}`} title={`Theme: ${theme}`}><Icon size={17} aria-hidden="true" /></button>;
}