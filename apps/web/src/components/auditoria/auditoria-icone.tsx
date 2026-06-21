import { BedDouble, CalendarRange, CircleSlash, Users, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CategoriaAcaoAuditoria } from "@/lib/types";

const ICONE_POR_CATEGORIA: Record<CategoriaAcaoAuditoria, typeof Wallet> = {
  pagamento: Wallet,
  reserva: CalendarRange,
  quarto: BedDouble,
  usuario: Users,
  bloqueio_externo: CircleSlash,
};

const COR_POR_CATEGORIA: Record<CategoriaAcaoAuditoria, string> = {
  pagamento: "bg-status-ocupado text-status-ocupado-foreground",
  reserva: "bg-primary/15 text-primary",
  quarto: "bg-status-livre text-status-livre-foreground",
  usuario: "bg-muted text-foreground",
  bloqueio_externo: "bg-destructive/15 text-destructive",
};

export function categoriaDaAcao(acao: string): CategoriaAcaoAuditoria {
  const prefixo = acao.split(".")[0];
  if (prefixo === "pagamento" || prefixo === "reserva" || prefixo === "quarto" || prefixo === "usuario") {
    return prefixo;
  }
  return "bloqueio_externo";
}

export function AuditoriaIcone({ acao }: { acao: string }) {
  const categoria = categoriaDaAcao(acao);
  const Icone = ICONE_POR_CATEGORIA[categoria];

  return (
    <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", COR_POR_CATEGORIA[categoria])}>
      <Icone className="size-4" />
    </span>
  );
}
