"use client";

import { useFavorites, type Favorite } from "@/lib/favorites";

export function FavoriteButton(props: Favorite) {
  const { isFavorite, toggle } = useFavorites();
  const active = isFavorite(props.ticker);

  return (
    <button
      type="button"
      onClick={() => toggle(props)}
      aria-pressed={active}
      className={[
        "inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent",
        active
          ? "border-accent bg-accent/10 text-accent"
          : "border-border bg-card hover:bg-border",
      ].join(" ")}
    >
      <span aria-hidden>{active ? "★" : "☆"}</span>
      {active ? "Favoritado" : "Favoritar"}
    </button>
  );
}
