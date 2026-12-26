import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FavoriteButton } from "@/components/favorite-button";
import { PriceChart } from "@/components/price-chart";
import { AssetLogo, ChangeBadge, Skeleton } from "@/components/ui";
import { FREE_TICKERS, RANGES, getQuote, isRange, type Quote, type Range } from "@/lib/brapi";
import { formatCompact, formatDateTime, formatPrice } from "@/lib/format";
import { AutoRefresh } from "@/components/auto-refresh";

type Props = PageProps<"/ativo/[ticker]">;

// Prerenderiza no build os ativos liberados sem token; os demais são gerados sob demanda
export function generateStaticParams() {
  return FREE_TICKERS.map((ticker) => ({ ticker }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const ticker = (await params).ticker.toUpperCase();
  return {
    title: `${ticker}: cotação e histórico`,
    description: `Preço atual, variação e gráfico histórico de ${ticker} na B3.`,
  };
}

export default function AssetPage(props: Props) {
  return (
    <>
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1 text-sm text-muted hover:text-foreground"
      >
        <span aria-hidden>←</span> Voltar para o mercado
      </Link>
      <Suspense fallback={<AssetSkeleton />}>
      <AutoRefresh />
        <AssetDetails {...props} />
      </Suspense>
    </>
  );
}

async function AssetDetails({ params, searchParams }: Props) {
  const ticker = (await params).ticker.toUpperCase();
  const { periodo } = await searchParams;
  const range: Range = isRange(periodo) ? periodo : "1mo";

  const result = await getQuote(ticker, range);

  if (!result.ok) {
    if (result.reason === "not-found") notFound();
    return <MissingToken ticker={ticker} />;
  }

  const q = result.quote;
  const rangeLabel = RANGES.find((r) => r.value === range)!.label;

  return (
    <article className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <AssetLogo src={q.logo} ticker={q.ticker} size={56} />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{q.ticker}</h1>
            <p className="text-sm text-muted">{q.name}</p>
          </div>
        </div>
        <FavoriteButton ticker={q.ticker} name={q.name} logo={q.logo} />
      </header>

      <div className="flex flex-wrap items-baseline gap-3">
        <p className="text-4xl font-semibold tabular-nums">{formatPrice(q.price)}</p>
        <ChangeBadge value={q.changePercent} size="lg" />
        <p className="w-full text-xs text-muted">
          Atualizado em {formatDateTime(q.updatedAt)} (horário de Brasília)
        </p>
      </div>

      <section aria-labelledby="grafico-titulo" className="rounded-lg border border-border bg-card p-4">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 id="grafico-titulo" className="font-semibold">Histórico de preço</h2>
          <nav aria-label="Período do gráfico" className="flex rounded-md border border-border p-0.5">
            {RANGES.map((r) => (
              <Link
                key={r.value}
                href={`/ativo/${q.ticker}?periodo=${r.value}`}
                scroll={false}
                replace
                aria-current={r.value === range ? "true" : undefined}
                className="rounded px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:text-foreground aria-[current]:bg-accent aria-[current]:text-white"
              >
                {r.label}
              </Link>
            ))}
          </nav>
        </div>
        <PriceChart data={q.history} rangeLabel={rangeLabel} />
      </section>

      <Stats quote={q} />
    </article>
  );
}

function Stats({ quote: q }: { quote: Quote }) {
  const position =
    ((q.price - q.fiftyTwoWeekLow) / (q.fiftyTwoWeekHigh - q.fiftyTwoWeekLow)) * 100;

  const items = [
    ["Abertura", formatPrice(q.open)],
    ["Fechamento anterior", formatPrice(q.previousClose)],
    ["Máxima do dia", formatPrice(q.dayHigh)],
    ["Mínima do dia", formatPrice(q.dayLow)],
    ["Volume", formatCompact(q.volume)],
    ["Valor de mercado", q.marketCap ? `R$ ${formatCompact(q.marketCap)}` : "—"],
    ["P/L", q.priceEarnings ? q.priceEarnings.toFixed(2).replace(".", ",") : "—"],
  ] as const;

  return (
    <section aria-labelledby="indicadores-titulo" className="rounded-lg border border-border bg-card p-4">
      <h2 id="indicadores-titulo" className="mb-4 font-semibold">Indicadores</h2>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
        {items.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="mt-0.5 font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6">
        <p id="faixa-52s" className="mb-2 text-xs text-muted">Faixa de 52 semanas</p>
        <div className="flex items-center gap-3 text-sm tabular-nums">
          <span>{formatPrice(q.fiftyTwoWeekLow)}</span>
          <div
            role="meter"
            aria-labelledby="faixa-52s"
            aria-valuemin={q.fiftyTwoWeekLow}
            aria-valuemax={q.fiftyTwoWeekHigh}
            aria-valuenow={q.price}
            aria-valuetext={`Preço atual ${formatPrice(q.price)}`}
            className="relative h-1.5 flex-1 rounded-full bg-border"
          >
            <span
              className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent ring-2 ring-card"
              style={{ left: `${Math.min(100, Math.max(0, position))}%` }}
            />
          </div>
          <span>{formatPrice(q.fiftyTwoWeekHigh)}</span>
        </div>
      </div>
    </section>
  );
}

function MissingToken({ ticker }: { ticker: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <h1 className="text-xl font-semibold">{ticker} precisa de uma chave da brapi</h1>
      <p className="mt-2 max-w-prose text-sm text-muted">
        Sem chave, a API gratuita libera só alguns ativos. Crie uma chave grátis em{" "}
        <a href="https://brapi.dev/dashboard" className="text-accent underline underline-offset-2">
          brapi.dev/dashboard
        </a>{" "}
        e coloque em <code className="rounded bg-border px-1">BRAPI_TOKEN</code> no arquivo{" "}
        <code className="rounded bg-border px-1">.env.local</code>.
      </p>
      <p className="mt-4 text-sm">Enquanto isso, experimente:</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {FREE_TICKERS.map((t) => (
          <li key={t}>
            <Link
              href={`/ativo/${t}`}
              className="inline-block rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:border-accent"
            >
              {t}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AssetSkeleton() {
  return (
    <div role="status" aria-label="Carregando ativo" className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="size-14" />
        <div className="space-y-2">
          <Skeleton className="h-7 w-24" />
          <Skeleton className="h-4 w-48" />
        </div>
      </div>
      <Skeleton className="h-10 w-40" />
      <Skeleton className="h-[22rem] w-full" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}
