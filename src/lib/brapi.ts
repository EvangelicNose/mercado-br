import "server-only";
import { cacheLife } from "next/cache";

/**
 * Camada de acesso à API da brapi.dev.
 * Roda só no servidor: o token (opcional) nunca chega ao navegador.
 *
 * Sem token, a brapi libera a listagem/busca de ativos e as cotações
 * detalhadas de PETR4, VALE3, ITUB4 e MGLU3.
 */

const BASE_URL = "https://brapi.dev/api";

export const FREE_TICKERS = ["PETR4", "VALE3", "ITUB4", "MGLU3"] as const;

export const RANGES = [
  { value: "5d", label: "5D" },
  { value: "1mo", label: "1M" },
  { value: "3mo", label: "3M" },
  { value: "1y", label: "1A" },
] as const;

export type Range = (typeof RANGES)[number]["value"];

export function isRange(value: unknown): value is Range {
  return RANGES.some((r) => r.value === value);
}

export type Asset = {
  ticker: string;
  name: string;
  price: number;
  changePercent: number;
  volume: number;
  marketCap: number | null;
  logo: string;
  sector: string | null;
};

export type PricePoint = {
  date: number; // timestamp em ms
  close: number;
};

export type Quote = {
  ticker: string;
  name: string;
  currency: string;
  logo: string;
  price: number;
  change: number;
  changePercent: number;
  dayHigh: number;
  dayLow: number;
  open: number;
  previousClose: number;
  volume: number;
  marketCap: number | null;
  fiftyTwoWeekLow: number;
  fiftyTwoWeekHigh: number;
  priceEarnings: number | null;
  updatedAt: string;
  history: PricePoint[];
};

export type QuoteResult =
  | { ok: true; quote: Quote }
  | { ok: false; reason: "not-found" | "missing-token" };

// --- Tipos crus da API (só o que usamos) ---

type RawListItem = {
  stock: string;
  name: string;
  close: number;
  change: number;
  volume: number;
  market_cap: number | null;
  logo: string;
  sector: string | null;
  type: string;
};

type RawQuote = {
  symbol: string;
  shortName: string;
  longName: string | null;
  currency: string;
  logourl: string;
  regularMarketPrice: number;
  regularMarketChange: number;
  regularMarketChangePercent: number;
  regularMarketDayHigh: number;
  regularMarketDayLow: number;
  regularMarketOpen: number;
  regularMarketPreviousClose: number;
  regularMarketVolume: number;
  regularMarketTime: string;
  marketCap: number | null;
  fiftyTwoWeekLow: number;
  fiftyTwoWeekHigh: number;
  priceEarnings: number | null;
  historicalDataPrice?: { date: number; close: number | null }[];
};

function withToken(url: URL) {
  const token = process.env.BRAPI_TOKEN;
  if (token) url.searchParams.set("token", token);
  return url;
}

export type AssetList = {
  assets: Asset[];
  /** Momento (ISO) em que os dados foram buscados na brapi. */
  updatedAt: string;
};

/** Lista os ativos mais negociados, com busca opcional por ticker ou nome. */
export async function getAssets(search?: string): Promise<AssetList> {
  "use cache";
  cacheLife("minutes");

  const url = withToken(new URL(`${BASE_URL}/quote/list`));
  url.searchParams.set("sortBy", "volume");
  url.searchParams.set("sortOrder", "desc");
  url.searchParams.set("type", "stock");
  url.searchParams.set("limit", "30");
  if (search) url.searchParams.set("search", search);

  const res = await fetch(url);
  if (!res.ok) throw new Error(`brapi respondeu ${res.status} ao listar ativos`);

  const data: { stocks: RawListItem[] } = await res.json();

  // Lido dentro do "use cache": reflete quando a entrada do cache foi criada.
  const updatedAt = new Date().toISOString();

  const assets = data.stocks.map((s) => ({
    ticker: s.stock,
    name: s.name,
    price: s.close,
    changePercent: s.change,
    volume: s.volume,
    marketCap: s.market_cap,
    logo: s.logo,
    sector: s.sector,
  }));

  return { assets, updatedAt };
}

/** Cotação detalhada de um ativo, com histórico diário no período pedido. */
export async function getQuote(
  ticker: string,
  range: Range = "1mo",
): Promise<QuoteResult> {
  "use cache";
  cacheLife("minutes");

  const url = withToken(
    new URL(`${BASE_URL}/quote/${encodeURIComponent(ticker.toUpperCase())}`),
  );
  url.searchParams.set("range", range);
  url.searchParams.set("interval", "1d");

  const res = await fetch(url);
  const data = await res.json();

  if (data?.code === "MISSING_TOKEN") return { ok: false, reason: "missing-token" };
  if (res.status === 404 || !data?.results?.length) {
    return { ok: false, reason: "not-found" };
  }
  if (!res.ok) throw new Error(`brapi respondeu ${res.status} para ${ticker}`);

  const q: RawQuote = data.results[0];

  return {
    ok: true,
    quote: {
      ticker: q.symbol,
      name: q.longName ?? q.shortName,
      currency: q.currency,
      logo: q.logourl,
      price: q.regularMarketPrice,
      change: q.regularMarketChange,
      changePercent: q.regularMarketChangePercent,
      dayHigh: q.regularMarketDayHigh,
      dayLow: q.regularMarketDayLow,
      open: q.regularMarketOpen,
      previousClose: q.regularMarketPreviousClose,
      volume: q.regularMarketVolume,
      marketCap: q.marketCap,
      fiftyTwoWeekLow: q.fiftyTwoWeekLow,
      fiftyTwoWeekHigh: q.fiftyTwoWeekHigh,
      priceEarnings: q.priceEarnings,
      updatedAt: q.regularMarketTime,
      history: (q.historicalDataPrice ?? [])
        .filter((p): p is { date: number; close: number } => p.close != null)
        .map((p) => ({ date: p.date * 1000, close: p.close })),
    },
  };
}
