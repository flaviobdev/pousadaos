/** Marca que o usuário escolheu um tema manualmente — a partir daí o relógio para de decidir por ele. */
export const THEME_OVERRIDE_KEY = "pousadaos-theme-override";

function horaEmSaoPaulo(date: Date): number {
  return Number(
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", hour: "numeric", hour12: false }).format(date),
  );
}

export type PeriodoDoDia = "manha" | "tarde" | "noite";

/** Manhã 6h–11h59, tarde 12h–17h59, noite 18h–5h59 — horário de São Paulo. */
export function periodoDoDiaSaoPaulo(date: Date = new Date()): PeriodoDoDia {
  const hora = horaEmSaoPaulo(date);
  if (hora >= 18 || hora < 6) return "noite";
  if (hora >= 12) return "tarde";
  return "manha";
}

export function isNoiteEmSaoPaulo(date: Date = new Date()): boolean {
  return periodoDoDiaSaoPaulo(date) === "noite";
}

export function horaAtualSaoPaulo(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export const SAUDACAO_POR_PERIODO: Record<PeriodoDoDia, string> = {
  manha: "Bom dia!",
  tarde: "Boa tarde!",
  noite: "Boa noite!",
};
