import { useSyncExternalStore } from "react";

const semInscricao = () => () => {};

function detectarIOS(): boolean {
  const ua = window.navigator.userAgent;
  if (/iphone|ipad|ipod/i.test(ua)) return true;

  // iPad com Safari recente em modo "desktop" se identifica como Mac no user agent — mas, ao
  // contrário de um Mac real, tem suporte a touch. É o jeito recomendado de pegar esse caso sem
  // precisar de uma lista de exceções.
  return window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1;
}

/** Detecta iPhone/iPad/iPod (inclui iPad em modo desktop). Só client-side — retorna false no SSR. */
export function isIOSDevice(): boolean {
  if (typeof window === "undefined") return false;
  return detectarIOS();
}

export function useIsIOS(): boolean {
  return useSyncExternalStore(semInscricao, isIOSDevice, () => false);
}
