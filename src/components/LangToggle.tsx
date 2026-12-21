"use client";

import { useLang } from "@/lib/i18n";

export function LangToggle() {
  const { isEn, toggleLang } = useLang();

  return (
    <button
      type="button"
      className="theme-toggle-btn lang-toggle-btn"
      onClick={toggleLang}
      aria-label={isEn ? "Switch language to Chinese" : "切换为英文界面 (Switch to English)"}
      title={isEn ? "Switch to Chinese (中文)" : "Switch to English"}
    >
      {isEn ? "中文" : "EN"}
    </button>
  );
}
