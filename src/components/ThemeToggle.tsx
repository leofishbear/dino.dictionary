"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";

type Theme = "light" | "dark";

export function ThemeToggle() {
  const { isEn } = useLang();
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const cur = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    setTheme(cur);
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem("dino-theme", next);
    } catch {
      // ignore storage errors
    }
  }

  const label = isEn
    ? theme === "dark"
      ? "Switch to light parchment theme"
      : "Switch to dark museum theme"
    : theme === "dark"
      ? "切换为纸卷亮色模式"
      : "切换为暗夜博物馆模式";

  return (
    <button
      type="button"
      className="theme-toggle-btn"
      onClick={toggle}
      aria-label={label}
      title={label}
    >
      {theme === "dark" ? (isEn ? "☀ Light" : "☀ 纸卷") : isEn ? "☾ Dark" : "☾ 暗夜"}
    </button>
  );
}
