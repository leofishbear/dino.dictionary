"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function SpeciesNavKeys({
  prevId,
  nextId,
}: {
  prevId: string | null;
  nextId: string | null;
}) {
  const router = useRouter();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (document.querySelector(".lightbox")) return;

      if (event.key === "ArrowLeft" && prevId) {
        event.preventDefault();
        router.push(`/species/${prevId}`);
      } else if (event.key === "ArrowRight" && nextId) {
        event.preventDefault();
        router.push(`/species/${nextId}`);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [prevId, nextId, router]);

  return null;
}
