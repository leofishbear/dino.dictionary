"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { orderedSpecies } from "@/lib/catalog";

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

  return (
    <nav className="species-mobile-pager" aria-label="快速翻阅词条">
      {prev ? (
        <Link className="smp-btn smp-prev" href={`/species/${prev.id}`} title={prev.nameZh}>
          <span aria-hidden="true">←</span>
          <span className="smp-label">{prev.nameZh}</span>
        </Link>
      ) : (
        <span className="smp-btn smp-disabled" aria-disabled="true">
          ← 首条
        </span>
      )}

      <button type="button" className="smp-btn smp-random" onClick={goRandom} aria-label="随机翻阅下一个古生物">
        随机翻阅
      </button>

      {next ? (
        <Link className="smp-btn smp-next" href={`/species/${next.id}`} title={next.nameZh}>
          <span className="smp-label">{next.nameZh}</span>
          <span aria-hidden="true">→</span>
        </Link>
      ) : (
        <span className="smp-btn smp-disabled" aria-disabled="true">
          末条 →
        </span>
      )}
    </nav>
  );
}
