import { Suspense } from "react";
import { AssetTable, AssetTableSkeleton } from "@/components/asset-table";
import { AutoRefresh } from "@/components/auto-refresh";
import { Favorites } from "@/components/favorites";
import { SearchBar, SearchBarFallback } from "@/components/search-bar";
import { getAssets } from "@/lib/brapi";
import { formatDateTime } from "@/lib/format";

/*
 * A página é um Server Component. O cabeçalho entra no "static shell"
 * prerenderizado; a tabela depende da busca (searchParams), então é
 * renderizada por requisição dentro de um <Suspense> com skeleton.
 */
export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <>
      <section className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Mercado hoje</h1>
        <p className="mt-1 text-muted">
          As ações mais negociadas da B3, atualizadas a cada poucos minutos.
        </p>
      </section>

      <Favorites />

      <section aria-labelledby="mercado-titulo">
        <h2 id="mercado-titulo" className="mb-3 text-sm font-semibold text-muted">
          Ações
        </h2>
        <Suspense fallback={<SearchBarFallback />}>
          <SearchBar />
        </Suspense>
        <Suspense fallback={<AssetTableSkeleton />}>
          <AssetResults searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}

async function AssetResults({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim() : undefined;
  const { assets, updatedAt } = await getAssets(query || undefined);

  return (
    <>
      <div className="my-2 flex items-center justify-end gap-3 text-xs text-muted">
        <AutoRefresh />
        <p>
          Atualizado em <time dateTime={updatedAt}>{formatDateTime(updatedAt)}</time>
        </p>
      </div>
      <AssetTable assets={assets} query={query} />
    </>
  );
}
