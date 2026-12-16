"use client";

// Light/dark toggle. First tap pins a theme (data-theme on <html> +
// localStorage); until then the system preference governs. A boot script in
// the layout re-applies the pinned theme before first paint.
import { useEffect, useState } from "react";

type Theme = "light" | "dark";

function currentTheme(): Theme {
  const pinned = document.documentElement.dataset.theme;
  if (pinned === "light" || pinned === "dark") return pinned;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);
  useEffect(() => setTheme(currentTheme()), []);

  const flip = () => {
    const next: Theme = (theme ?? currentTheme()) === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // private mode etc. — theme still applies for this visit
    }
    setTheme(next);
  };

  return (
    <button
      onClick={flip}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      style={{
        border: "1.5px solid rgba(255,255,255,0.35)",
        background: "rgba(0,0,0,0.20)",
        color: "var(--chalk)",
        width: 34,
        height: 34,
        borderRadius: 999,
        cursor: "pointer",
        fontSize: 15,
        lineHeight: 1,
        flex: "none",
      }}
    >
      {theme === "dark" ? "☀" : "☾"}
    </button>
  );
}
