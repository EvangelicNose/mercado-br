const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

const compact = new Intl.NumberFormat("pt-BR", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const percent = new Intl.NumberFormat("pt-BR", {
  style: "percent",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: "exceptZero",
});

export const formatPrice = (value: number) => brl.format(value);

export const formatCompact = (value: number | null) =>
  value == null ? "—" : compact.format(value);

/** Recebe a variação já em pontos percentuais (ex.: 1.5 = 1,5%). */
export const formatPercent = (value: number) => percent.format(value / 100);

export const formatDate = (value: number | string, withYear = false) =>
  new Date(value).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    ...(withYear && { year: "numeric" }),
    timeZone: "America/Sao_Paulo",
  });

export const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  });
