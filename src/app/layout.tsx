import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Mercado BR · Cotações da bolsa brasileira",
    template: "%s · Mercado BR",
  },
  description:
    "Acompanhe cotações, variações e o histórico de preços das ações da B3.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <ThemeProvider>
          <a
            href="#conteudo"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-white"
          >
            Pular para o conteúdo
          </a>
          <header className="sticky top-0 z-10 shadow-md border-b border-border bg-background/80 backdrop-blur">
            <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
              <Link
                href="/"
                className="flex items-center gap-2 font-semibold tracking-tight"
              >
                <span
                  aria-hidden
                  className="grid size-7 place-items-center rounded-md bg-accent text-sm text-white"
                >
                  ◎
                </span>
                Mercado BR
              </Link>
              <ThemeToggle />
            </div>
          </header>
          <main id="conteudo" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
            {children}
          </main>
          <footer className="border-t border-border py-6 text-center text-xs text-muted">
            Dados fornecidos por{" "}
            <a
              href="https://brapi.dev"
              className="underline underline-offset-2 hover:text-foreground"
            >
              brapi.dev
            </a>
            . Cotações podem ter atraso. Não é recomendação de investimento.
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
