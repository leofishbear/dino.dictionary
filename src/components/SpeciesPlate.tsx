"use client";

import { useState } from "react";

type Phase = "try" | "ok" | "miss";

export function SpeciesPlate({
  id,
  name,
  src,
  known,
}: {
  id: string;
  name: string;
  src: string;
  known: boolean;
}) {
  // When the plate file is absent, skip the request so the page never flashes a broken image.
  const [phase, setPhase] = useState<Phase>(known ? "ok" : "miss");

  return (
    <figure className="plate-frame">
      <div className={`plate phase-${phase}`}>
        {phase !== "miss" ? (
          <img
            src={src}
            width={1280}
            height={720}
            alt={`${name}，面朝左的全身侧视`}
            fetchPriority="high"
            onLoad={() => setPhase("ok")}
            onError={() => setPhase("miss")}
          />
        ) : null}
        <div className="plate-fallback">
          <span>配图待补</span>
          <small>{id}.jpg</small>
        </div>
      </div>
      {phase === "ok" ? <figcaption className="plate-caption">{name} · 侧视</figcaption> : null}
    </figure>
  );
}
