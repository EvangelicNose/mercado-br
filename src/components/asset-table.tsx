import Link from "next/link";
import type { Asset } from "@/lib/brapi";
import { formatCompact, formatPrice } from "@/lib/format";
import { AssetLogo, ChangeBadge, Skeleton } from "./ui";

export function AssetTable({ assets, query }: { assets: Asset[]; query?: string }) {
  if (assets.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border px-4 py-12 text-center">
        <p className="font-medium">Nenhum ativo encontrado para “{query}”.</p>
        <p className="mt-1 text-sm text-muted">
          Tente o código (ex.: VALE3) ou parte do nome da empresa.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <table className="w-full text-sm">
        <caption className="sr-only">
          {query ? `Resultados da busca por ${query}` : "Ações mais negociadas hoje"}
        </caption>
        <thead className="border-b border-border text-left text-xs text-muted bg-muted/10">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium">Ativo</th>
            <th scope="col" className="px-4 py-3 text-right font-medium">Preço</th>
            <th scope="col" className="px-4 py-3 text-right font-medium">Variação</th>
            <th scope="col" className="hidden px-4 py-3 text-right font-medium md:table-cell">Volume</th>
            <th scope="col" className="hidden px-4 py-3 text-right font-medium lg:table-cell">Valor de mercado</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {assets.map((a) => (
            <tr key={a.ticker} className="relative transition-colors hover:bg-border/30 focus-within:bg-border/30 even:bg-muted/10 even:hover:bg-muted/20 even:focus-within:bg-muted/20">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <AssetLogo src={a.logo} ticker={a.ticker} />
                  <div className="min-w-0">
                    <Link
                      href={`/ativo/${a.ticker}`}
                      className="font-semibold outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent"
                    >
                      {a.ticker}
                    </Link>
                    <p className="max-w-56 truncate text-xs text-muted">{a.name}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3 text-right tabular-nums">{formatPrice(a.price)}</td>
              <td className="px-4 py-3 text-right">
                <ChangeBadge value={a.changePercent} />
              </td>
              <td className="hidden px-4 py-3 text-right tabular-nums text-muted md:table-cell">
                {formatCompact(a.volume)}
              </td>
              <td className="hidden px-4 py-3 text-right tabular-nums text-muted lg:table-cell">
                {a.marketCap ? `R$ ${formatCompact(a.marketCap)}` : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AssetTableSkeleton() {
  return (
    <div
      role="status"
      aria-label="Carregando cotações"
      className="divide-y divide-border rounded-lg border border-border bg-card"
    >
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3">
          <Skeleton className="size-8" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-3 w-32" />
          </div>
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-5 w-16" />
        </div>
      ))}
    </div>
  );
}
