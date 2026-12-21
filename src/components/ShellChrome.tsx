"use client";

import Link from "next/link";
import { useLang } from "@/lib/i18n";

export function SpineLink({ version }: { version: string }) {
  const { isEn } = useLang();
  return (
    <Link
      className="spine"
      href="/"
      aria-label={isEn ? "Prehistoric Encyclopedia Home" : "古生物百科首页"}
    >
      <span className="spine-title">{isEn ? "PREHISTORIC ATLAS" : "古生物百科"}</span>
      <span className="spine-ver">{version}</span>
    </Link>
  );
}

export function FooterColophon({ version, total }: { version: string; total: number }) {
  const { isEn } = useLang();
  return (
    <footer className="colophon">
      <p>
        {isEn ? (
          <>
            Prehistoric Life Encyclopedia · Catalog {version} · {total} species. Facts and descriptions reflect verified entries.{" "}
            <Link className="colophon-link" href="/references">
              References &amp; Sources →
            </Link>
          </>
        ) : (
          <>
            古生物百科 · 目录 {version} · 共 {total} 条。信息条和简介按已核条目显示。{" "}
            <Link className="colophon-link" href="/references">
              权威文献与资料来源 →
            </Link>
          </>
        )}
      </p>
    </footer>
  );
}
