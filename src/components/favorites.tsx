"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useFavorites } from "@/lib/favorites";
import { formatPrice } from "@/lib/format";
import { useAutoRefresh } from "@/lib/use-auto-refresh";
import { AssetLogo, ChangeBadge, Skeleton } from "./ui";

type LiveQuote = { price: number; changePercent: number } | null;

export function Favorites() {
  const { favorites } = useFavorites();
  const [quotes, setQuotes] = useState<Record<string, LiveQuote>>({});
  const tickers = favorites.map((f) => f.ticker).join(",");
  const [refreshCount, setRefreshCount] = useState(0);
  useAutoRefresh(() => setRefreshCount((n) => n + 1));

  useEffect(() => {
    if (!tickers) return;
    const controller = new AbortController();
    fetch(`/api/quotes?tickers=${tickers}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => setQuotes(data.quotes))
      .catch(() => {}); // sem cotação ao vivo, o card mostra só o nome
    return () => controller.abort();
  }, [tickers, refreshCount]);

  return (
    <section aria-labelledby="favoritos-titulo" className="mb-10">
      <h2 id="favoritos-titulo" className="mb-3 text-sm font-semibold text-muted">
        Seus favoritos
      </h2>

      {favorites.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
          Abra um ativo e clique em <span aria-hidden>☆</span> <strong>Favoritar</strong>{" "}
          para acompanhá-lo aqui.
        </p>
      ) : (
        <ul className="flex snap-x gap-3 overflow-x-auto pb-2">
          {favorites.map((fav) => {
            const q = quotes[fav.ticker];
            return (
              <li key={fav.ticker} className="snap-start">
                <Link
                  href={`/ativo/${fav.ticker}`}
                  className="flex w-44 flex-col gap-2 rounded-lg border border-border bg-card p-3 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <span className="flex items-center gap-2">
                    <AssetLogo src={fav.logo} ticker={fav.ticker} size={24} />
                    <span className="font-semibold">{fav.ticker}</span>
                  </span>
                  {q === undefined ? (
                    <Skeleton className="h-5 w-24" />
                  ) : q === null ? (
                    <span className="truncate text-xs text-muted">{fav.name}</span>
                  ) : (
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-sm tabular-nums">{formatPrice(q.price)}</span>
                      <ChangeBadge value={q.changePercent} />
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
