import { NextResponse, type NextRequest } from "next/server";
import { getQuote } from "@/lib/brapi";

/**
 * GET /api/quotes?tickers=PETR4,VALE3
 *
 * Proxy usado pelos componentes de cliente (ex.: favoritos).
 * O navegador nunca fala direto com a brapi, então o token fica no servidor.
 */
export async function GET(request: NextRequest) {
  const tickers = (request.nextUrl.searchParams.get("tickers") ?? "")
    .split(",")
    .map((t) => t.trim().toUpperCase())
    .filter((t) => /^[A-Z0-9]{4,6}$/.test(t))
    .slice(0, 20);

  const results = await Promise.allSettled(tickers.map((t) => getQuote(t, "5d")));

  const quotes = Object.fromEntries(
    tickers.map((ticker, i) => {
      const r = results[i];
      if (r.status === "fulfilled" && r.value.ok) {
        const { price, changePercent } = r.value.quote;
        return [ticker, { price, changePercent }];
      }
      return [ticker, null];
    }),
  );

  return NextResponse.json({ quotes });
}
