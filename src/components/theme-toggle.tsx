"use client";

import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Ativar tema claro" : "Ativar tema escuro"}
      className="grid size-9 place-items-center rounded-md border border-border bg-card text-base transition-colors hover:bg-border focus-visible:outline-2 focus-visible:outline-accent"
    >
      {/* Os dois ícones existem no HTML; o CSS escolhe qual mostrar, sem flash na hidratação */}
      <span aria-hidden className="dark:hidden">
        ☾
      </span>
      <span aria-hidden className="hidden dark:inline">
        ☀
      </span>
    </button>
  );
}
