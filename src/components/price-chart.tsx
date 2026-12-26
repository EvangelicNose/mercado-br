"use client";

import { useId } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PricePoint } from "@/lib/brapi";
import { formatDate, formatPercent, formatPrice } from "@/lib/format";

export function PriceChart({ data, rangeLabel }: { data: PricePoint[]; rangeLabel: string }) {
  const gradientId = useId();

  if (data.length < 2) {
    return (
      <div className="grid h-72 place-items-center text-sm text-muted">
        Sem histórico suficiente para este período.
      </div>
    );
  }

  const first = data[0].close;
  const last = data[data.length - 1].close;
  const variation = ((last - first) / first) * 100;
  const color = last >= first ? "var(--up)" : "var(--down)";

  return (
    <figure>
      <div
        role="img"
        aria-label={`Gráfico de preço em ${rangeLabel}: de ${formatPrice(first)} para ${formatPrice(last)}, variação de ${formatPercent(variation)}.`}
        className="h-72 w-full"
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="date"
              tickFormatter={(v: number) => formatDate(v)}
              tick={{ fill: "var(--muted)", fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              minTickGap={32}
            />
            <YAxis
              domain={["auto", "auto"]}
              tickFormatter={(v: number) => v.toFixed(2).replace(".", ",")}
              tick={{ fill: "var(--muted)", fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              width={48}
            />
            <Tooltip
              cursor={{ stroke: "var(--muted)", strokeDasharray: "3 3" }}
              contentStyle={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                fontSize: 13,
              }}
              labelStyle={{ color: "var(--muted)" }}
              labelFormatter={(v) => formatDate(Number(v), true)}
              formatter={(v) => [formatPrice(Number(v)), "Fechamento"]}
            />
            <Area
              type="monotone"
              dataKey="close"
              stroke={color}
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              animationDuration={500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="mt-2 text-xs text-muted">
        Variação no período: <span className="tabular-nums">{formatPercent(variation)}</span>
      </figcaption>
    </figure>
  );
}
