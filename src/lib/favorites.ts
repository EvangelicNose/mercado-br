"use client";

import { useCallback, useSyncExternalStore } from "react";

export type Favorite = { ticker: string; name: string; logo: string };

const KEY = "mercado-br:favoritos";
const EVENT = "mercado-br:favoritos-mudou";
const EMPTY: Favorite[] = [];

// Guardamos a última leitura para devolver a mesma referência
// enquanto o localStorage não mudar (exigência do useSyncExternalStore).
let lastRaw: string | null = null;
let lastValue: Favorite[] = EMPTY;

function read(): Favorite[] {
  const raw = localStorage.getItem(KEY);
  if (raw !== lastRaw) {
    lastRaw = raw;
    try {
      lastValue = raw ? (JSON.parse(raw) as Favorite[]) : EMPTY;
    } catch {
      lastValue = EMPTY;
    }
  }
  return lastValue;
}

function write(value: Favorite[]) {
  localStorage.setItem(KEY, JSON.stringify(value));
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(callback: () => void) {
  // "storage" sincroniza entre abas; o evento próprio, dentro da mesma aba
  window.addEventListener("storage", callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EVENT, callback);
  };
}

export function useFavorites() {
  const favorites = useSyncExternalStore(subscribe, read, () => EMPTY);

  const isFavorite = useCallback(
    (ticker: string) => favorites.some((f) => f.ticker === ticker),
    [favorites],
  );

  const toggle = useCallback((fav: Favorite) => {
    const current = read();
    const exists = current.some((f) => f.ticker === fav.ticker);
    write(exists ? current.filter((f) => f.ticker !== fav.ticker) : [...current, fav]);
  }, []);

  return { favorites, isFavorite, toggle };
}
