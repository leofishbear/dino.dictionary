"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { orderedSpecies } from "@/lib/catalog";
import { displayNameById, useLang } from "@/lib/i18n";

type Neighbor = {
  id: string;
  nameZh: string;
};

export function SpeciesMobilePager({
  currentId,
  prev,
  next,
}: {
  currentId: string;
  prev: Neighbor | null;
  next: Neighbor | null;
}) {
  const { lang, isEn } = useLang();
  const router = useRouter();

  function goRandom() {
    const pool = orderedSpecies.filter((item) => item.id !== currentId);
    if (!pool.length) return;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(10);
    }
    router.push(`/species/${picked.id}`);
  }

  const prevLabel = prev ? displayNameById(prev.id, prev.nameZh, lang) : "";
  const nextLabel = next ? displayNameById(next.id, next.nameZh, lang) : "";

  return (
    <nav className="species-mobile-pager" aria-label={isEn ? "Quick browse" : "快速翻阅词条"}>
      {prev ? (
        <Link className="smp-btn smp-prev" href={`/species/${prev.id}`} title={prevLabel}>
          <span aria-hidden="true">←</span>
          <span className="smp-label">{prevLabel}</span>
        </Link>
      ) : (
        <span className="smp-btn smp-disabled" aria-disabled="true">
          {isEn ? "← First" : "← 首条"}
        </span>
      )}

      <button
        type="button"
        className="smp-btn smp-random"
        onClick={goRandom}
        aria-label={isEn ? "Open a random species" : "随机翻阅下一个古生物"}
      >
        {isEn ? "Random" : "随机翻阅"}
      </button>

      {next ? (
        <Link className="smp-btn smp-next" href={`/species/${next.id}`} title={nextLabel}>
          <span className="smp-label">{nextLabel}</span>
          <span aria-hidden="true">→</span>
        </Link>
      ) : (
        <span className="smp-btn smp-disabled" aria-disabled="true">
          {isEn ? "Last →" : "末条 →"}
        </span>
      )}
    </nav>
  );
}
