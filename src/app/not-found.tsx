import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="text-5xl font-bold text-muted">404</p>
      <h1 className="mt-4 text-xl font-semibold">Ativo não encontrado</h1>
      <p className="mt-1 text-sm text-muted">Confira o código e tente de novo.</p>
      <Link
        href="/"
        className="mt-6 inline-block rounded-md bg-accent px-4 py-2 text-sm font-medium text-white"
      >
        Voltar para o mercado
      </Link>
    </div>
  );
}
