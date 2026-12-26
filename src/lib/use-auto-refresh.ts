"use client";

import { useEffect, useRef } from "react";

export const AUTO_REFRESH_MS = 60_000;

/**
 * Chama `callback` a cada `intervalMs` enquanto a aba está visível.
 * Ao ocultar a aba, pausa e guarda a contagem e o horário; ao voltar, soma a
 * contagem ao tempo oculto: se passou do intervalo, atualiza na hora; senão,
 * espera só o que falta.
 */
export function useAutoRefresh(callback: () => void, intervalMs = AUTO_REFRESH_MS) {
  const callbackRef = useRef(callback);
  useEffect(() => {
    callbackRef.current = callback;
  });

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Início da contagem atual (último refresh ou retomada).
    let countStart = Date.now();
    // Salvos ao ocultar: quanto já tinha sido contado e quando ocultou.
    let countedBeforeHide = 0;
    let hiddenAt: number | undefined;

    const schedule = (delay: number) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        callbackRef.current();
        countStart = Date.now();
        schedule(intervalMs);
      }, delay);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        clearTimeout(timer);
        hiddenAt = Date.now();
        countedBeforeHide = hiddenAt - countStart;
        return;
      }
      if (hiddenAt === undefined) return;

      const now = Date.now();
      const elapsed = countedBeforeHide + (now - hiddenAt);
      hiddenAt = undefined;

      if (elapsed > intervalMs) {
        // Contagem + tempo oculto passou do intervalo: atualiza na hora.
        callbackRef.current();
        countStart = now;
        schedule(intervalMs);
      } else {
        // Senão, continua a contagem de onde estava.
        countStart = now - elapsed;
        schedule(intervalMs - elapsed);
      }
    };

    if (document.hidden) hiddenAt = Date.now();
    else schedule(intervalMs);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [intervalMs]);
}
