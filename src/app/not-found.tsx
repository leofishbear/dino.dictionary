"use client";

import Link from "next/link";
import { useLang } from "@/lib/i18n";

export default function NotFound() {
  const { isEn } = useLang();
  return (
    <article>
      <p className="kicker">{isEn ? "NOT FOUND" : "未找到"}</p>
      <h1>{isEn ? "Entry Not Found" : "没有这一条"}</h1>
      <p className="deck">
        {isEn
          ? "No matching species exists in the catalog. Return to the index to search again."
          : "目录里没有对应的物种。回到首页再检索一次。"}
      </p>
      <p>
        <Link className="text-link" href="/">
          {isEn ? "Back to Catalog" : "返回目录"}
        </Link>
      </p>
    </article>
  );
}
