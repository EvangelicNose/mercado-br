import { formatPercent } from "@/lib/format";

export function ChangeBadge({
  value,
  size = "sm",
}: {
  value: number;
  size?: "sm" | "lg";
}) {
  const up = value > 0;
  const down = value < 0;
  const arrow = up ? "▲" : down ? "▼" : "•";

  return (
    <span
      className={[
        "inline-flex items-center gap-1 rounded-md font-medium tabular-nums border",
        size === "lg" ? "px-3 py-1.5 text-sm" : "px-2 py-1 text-xs",
        up && "bg-up/10 text-up",
        down && "bg-down/10 text-down",
        !up && !down && "bg-border text-muted",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span aria-hidden>{arrow}</span>
      <span>
        <span className="sr-only">{up ? "alta de " : down ? "queda de " : "variação de "}</span>
        {formatPercent(value)}
      </span>
    </span>
  );
}

export function AssetLogo({
  src,
  ticker,
  size = 32,
}: {
  src: string;
  ticker: string;
  size?: number;
}) {
  return (
    // Logos são SVGs externos pequenos; <img> evita configurar o otimizador para SVG.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      className="shrink-0 rounded-md bg-white object-contain ring-1 ring-border"
      data-ticker={ticker}
    />
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-md bg-border ${className}`} />;
}
