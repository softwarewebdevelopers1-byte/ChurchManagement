import React, { useEffect, useState } from "react";
import type { Theme } from "./themeContextValue";
import { ThemeContext } from "./themeContextValue";

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });

  useEffect(() => {
    localStorage.setItem("theme", theme);
    const root = document.documentElement;

    if (theme === "dark") {
      root.style.setProperty("--gold", "#C9A84C");
      root.style.setProperty("--gold-light", "#E8C97A");
      root.style.setProperty("--gold-dim", "#8B6F2E");
      root.style.setProperty("--bg", "#0F1117");
      root.style.setProperty("--surface", "#181C26");
      root.style.setProperty("--surface2", "#1F2535");
      root.style.setProperty("--surface3", "#252B3B");
      root.style.setProperty("--border", "#2A3045");
      root.style.setProperty("--text", "#F0EDE6");
      root.style.setProperty("--muted", "#7A829A");
      root.style.setProperty("--green", "#4CAF50");
      root.style.setProperty("--blue", "#4A90D9");
      root.style.setProperty("--red", "#E05C5C");
    } else {
      root.style.setProperty("--gold", "#C9A84C");
      root.style.setProperty("--gold-light", "#E8C97A");
      root.style.setProperty("--gold-dim", "#8B6F2E");
      root.style.setProperty("--bg", "#F5F5F0");
      root.style.setProperty("--surface", "#FFFFFF");
      root.style.setProperty("--surface2", "#F0F0EB");
      root.style.setProperty("--surface3", "#E8E8E0");
      root.style.setProperty("--border", "#D0D0C8");
      root.style.setProperty("--text", "#1A1A1A");
      root.style.setProperty("--muted", "#6B6B6B");
      root.style.setProperty("--green", "#4CAF50");
      root.style.setProperty("--blue", "#4A90D9");
      root.style.setProperty("--red", "#E05C5C");
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
