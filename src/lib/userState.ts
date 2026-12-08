"use client";

import { useCallback, useEffect, useState } from "react";

const READ_KEY = "dino-read-ids";
const FAV_KEY = "dino-fav-ids";

function readSet(key: string): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((v) => typeof v === "string")) : new Set();
  } catch {
    return new Set();
  }
}

function writeSet(key: string, set: Set<string>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify([...set]));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export function useCollectionState() {
  const [readIds, setReadIds] = useState<Set<string>>(() => new Set());
  const [favIds, setFavIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    setReadIds(readSet(READ_KEY));
    setFavIds(readSet(FAV_KEY));
  }, []);

  const markRead = useCallback((id: string) => {
    setReadIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      writeSet(READ_KEY, next);
      return next;
    });
  }, []);

  const toggleFav = useCallback((id: string) => {
    setFavIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      writeSet(FAV_KEY, next);
      return next;
    });
  }, []);

  return { readIds, favIds, markRead, toggleFav };
}
