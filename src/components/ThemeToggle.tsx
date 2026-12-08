"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";

export function ThemeToggle() {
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

  return (
    <button
      type="button"
      className="theme-toggle-btn"
      onClick={toggle}
      aria-label={theme === "dark" ? "切换为纸卷亮色模式" : "切换为暗夜博物馆模式"}
      title={theme === "dark" ? "切换为纸卷亮色模式" : "切换为暗夜博物馆模式"}
    >
      {theme === "dark" ? "☀ 纸卷" : "☾ 暗夜"}
    </button>
  );
}
