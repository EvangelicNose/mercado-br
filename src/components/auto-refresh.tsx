"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useAutoRefresh } from "@/lib/use-auto-refresh";

/**
 * Re-renderiza os Server Components da rota a cada 60 s (aba visível) e
 * mostra "Atualizando…" enquanto o refresh está em andamento.
 * O refresh não invalida o cache do servidor: os dados ficam tão novos
 * quanto o cacheLife("minutes") de getAssets permite.
 */
export function AutoRefresh() {
  const router = useRouter();
  // router.refresh() dentro de uma transição: isPending fica true até o
  // novo payload do servidor ser aplicado na tela.
  const [isPending, startTransition] = useTransition();
  useAutoRefresh(() => startTransition(() => router.refresh()));

  // O role="status" fica sempre montado para leitores de tela anunciarem a mudança.
  return (
    <span role="status" className="inline-flex items-center gap-1.5">
      {isPending && (
        <>
          <span
            aria-hidden
            className="size-3 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
          />
          Atualizando…
        </>
      )}
    </span>
  );
}
