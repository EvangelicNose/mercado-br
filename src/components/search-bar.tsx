"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

const DEBOUNCE_MS = 300;

export function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(searchParams.get("q") ?? "");
  const [isPending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function handleChange(next: string) {
    setValue(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      // A busca vive na URL: dá para compartilhar o link e usar o "voltar"
      const params = new URLSearchParams(searchParams);
      if (next.trim()) params.set("q", next.trim());
      else params.delete("q");
      const query = params.toString();
      startTransition(() => {
        router.replace(query ? `/?${query}` : "/", { scroll: false });
      });
    }, DEBOUNCE_MS);
  }

  return (
    <div role="search" className="relative mb-4">
      <label htmlFor="busca" className="sr-only">
        Buscar ativo por código ou nome
      </label>
      <span
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
      >
        ⌕
      </span>
      <input
        id="busca"
        type="search"
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Buscar por código ou empresa (ex.: ITUB, Petrobras)"
        autoComplete="off"
        className="h-11 w-full rounded-lg border border-border bg-card pl-9 pr-10 text-sm outline-none transition-shadow placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/30"
      />
      {isPending && (
        <span
          role="status"
          aria-label="Buscando"
          className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin rounded-full border-2 border-accent border-t-transparent"
        />
      )}
    </div>
  );
}

export function SearchBarFallback() {
  return <div aria-hidden className="mb-4 h-11 rounded-lg border border-border bg-card" />;
}
