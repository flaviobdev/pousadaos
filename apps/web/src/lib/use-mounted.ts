import { useSyncExternalStore } from "react";

const semInscricao = () => () => {};

/** True só depois da hidratação — evita mismatch de SSR para UI que depende de estado só-client (ex.: tema). */
export function useMounted(): boolean {
  return useSyncExternalStore(semInscricao, () => true, () => false);
}
