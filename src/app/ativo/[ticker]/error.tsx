"use client";

import Link from "next/link";

export default function AssetError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="rounded-lg border border-border bg-card p-6 text-center">
      <h1 className="text-lg font-semibold">Não foi possível carregar este ativo</h1>
      <p className="mt-1 text-sm text-muted">
        A API de cotações pode estar instável. Tente de novo em instantes.
      </p>
      <div className="mt-4 flex justify-center gap-2">
        <button
          type="button"
          onClick={reset}
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white"
        >
          Tentar novamente
        </button>
        <Link href="/" className="rounded-md border border-border px-4 py-2 text-sm font-medium">
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}
