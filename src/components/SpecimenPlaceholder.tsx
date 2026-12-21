"use client";

import React from "react";
import { displayEra, useLang } from "@/lib/i18n";

type SpecimenPlaceholderProps = {
  nameZh: string;
  nameSci?: string;
  era?: string;
  catalogNo?: string;
  /** "card" for grid/list/tree cards, "compact" for small thumbs (map/search/museum), "hero" for large detail/banner stage */
  variant?: "card" | "compact" | "hero";
  className?: string;
};

export function SpecimenPlaceholder({
  nameZh,
  nameSci,
  era,
  catalogNo,
  variant = "card",
  className = "",
}: SpecimenPlaceholderProps) {
  const { lang, isEn } = useLang();

  if (variant === "compact") {
    return (
      <div
        className={`specimen-placeholder specimen-placeholder--compact ${className}`}
        aria-label={isEn ? `${nameZh} (archival card)` : `${nameZh}（博物档案占位卡）`}
      >
        <span className="specimen-placeholder__mono" aria-hidden="true">
          {catalogNo ? `#${catalogNo}` : nameZh.slice(0, 1)}
        </span>
        <span className="specimen-placeholder__mini-tag">{isEn ? "Pending" : "待补绘"}</span>
      </div>
    );
  }

  return (
    <div
      className={`specimen-placeholder specimen-placeholder--${variant} ${className}`}
      role="img"
      aria-label={
        isEn
          ? `${nameZh}${nameSci ? ` (${nameSci})` : ""} archival specimen card`
          : `${nameZh}${nameSci ? `（${nameSci}）` : ""} 博物档案，图版待补绘`
      }
    >
      <div className="specimen-placeholder__frame">
        <div className="specimen-placeholder__top">
          <span className="specimen-placeholder__badge">
            {isEn ? "ARCHIVAL SPECIMEN · PLATE PENDING" : "博物档案 · 图版待补绘"}
          </span>
          {catalogNo ? <span className="specimen-placeholder__no">NO. {catalogNo}</span> : null}
        </div>
        <div className="specimen-placeholder__center">
          <svg
            className="specimen-placeholder__emblem"
            viewBox="0 0 64 40"
            width={variant === "hero" ? 64 : 44}
            height={variant === "hero" ? 40 : 28}
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M6 20 C16 8, 48 8, 58 20 C48 32, 16 32, 6 20 Z"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeDasharray="2.5 2"
            />
            <circle cx="32" cy="20" r="6.5" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="32" cy="20" r="2" fill="currentColor" />
            <line x1="14" y1="20" x2="23" y2="20" stroke="currentColor" strokeWidth="1" />
            <line x1="41" y1="20" x2="50" y2="20" stroke="currentColor" strokeWidth="1" />
          </svg>
          <span className="specimen-placeholder__name">{nameZh}</span>
          {nameSci ? <em className="specimen-placeholder__sci">{nameSci}</em> : null}
        </div>
        <div className="specimen-placeholder__bottom">
          {era ? (
            <span>{displayEra(era, lang)}</span>
          ) : (
            <span>{isEn ? "Natural History Atlas" : "自然史图鉴"}</span>
          )}
          <span>{isEn ? "Verified entry & references" : "科学词条与文献已核录"}</span>
        </div>
      </div>
    </div>
  );
}
