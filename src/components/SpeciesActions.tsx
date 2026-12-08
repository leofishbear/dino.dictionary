"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useCollectionState } from "@/lib/userState";

export function SpeciesActions({ id }: { id: string }) {
  const { favIds, markRead, toggleFav } = useCollectionState();
  const isFav = favIds.has(id);

  useEffect(() => {
    markRead(id);
  }, [id, markRead]);

  return (
    <div className="species-actions">
      <button
        type="button"
        className="action-btn fav-btn"
        aria-pressed={isFav}
        onClick={() => toggleFav(id)}
      >
        {isFav ? "★ 已收藏" : "☆ 收藏"}
      </button>
      <Link className="action-btn action-link" href={`/compare?a=${encodeURIComponent(id)}`}>
        体型对比
      </Link>
    </div>
  );
}
