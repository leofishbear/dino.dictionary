"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCollectionState } from "@/lib/userState";
import { SpeciesAudioGuide } from "./SpeciesAudioGuide";
import { SpeciesPosterButton } from "./SpeciesPosterButton";

export function SpeciesActions({ id }: { id: string }) {
  const { favIds, markRead, toggleFav } = useCollectionState();
  const isFav = favIds.has(id);
  const [popping, setPopping] = useState(false);

  useEffect(() => {
    markRead(id);
  }, [id, markRead]);

  function handleFavClick() {
    const nextFav = !isFav;
    toggleFav(id);
    if (nextFav) {
      setPopping(false);
      requestAnimationFrame(() => setPopping(true));
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(12);
      }
      window.setTimeout(() => setPopping(false), 480);
    }
  }

  return (
    <div className="species-actions">
      <button
        type="button"
        className={`action-btn fav-btn${popping ? " is-popping" : ""}`}
        aria-pressed={isFav}
        onClick={handleFavClick}
      >
        <span className="fav-star" aria-hidden="true">
          {isFav ? "★" : "☆"}
        </span>
        <span>{isFav ? "已收藏" : "收藏"}</span>
      </button>
      <Link className="action-btn action-link" href={`/compare?a=${encodeURIComponent(id)}`}>
        体型对比
      </Link>
      <SpeciesPosterButton id={id} />
      <SpeciesAudioGuide id={id} />
    </div>
  );
}
