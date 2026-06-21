import { LogIn, LogOut } from "lucide-react";
import type { EntradaHoje, SaidaHoje, StatusPagamento } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const rotuloPagamento: Record<StatusPagamento, string> = {
  pago: "Pago",
  parcial: "Pago parcial",
  pendente: "Pendente",
};

function subtitulo(tipo: "entrada" | "saida", item: EntradaHoje | SaidaHoje): string {
  if (tipo === "entrada") {
    const entrada = item as EntradaHoje;
    return `${entrada.quartoNome} · ${entrada.numeroHospedes} ${entrada.numeroHospedes === 1 ? "hóspede" : "hóspedes"}`;
  }
  const saida = item as SaidaHoje;
  return saida.checkoutFeito ? `${saida.quartoNome} · checkout feito` : `${saida.quartoNome} · aguardando saída`;
}

export function MovimentoList({
  tipo,
  itens,
}: {
  tipo: "entrada" | "saida";
  itens: (EntradaHoje | SaidaHoje)[];
}) {
  const Icon = tipo === "entrada" ? LogIn : LogOut;

  return (
    <div className="rounded-2xl border border-border/70 bg-card px-5 py-5">
      <div className="flex items-center gap-2.5">
        <span
          className={cn(
            "flex size-8 items-center justify-center rounded-lg",
            tipo === "entrada"
              ? "bg-status-livre text-status-livre-foreground"
              : "bg-status-ocupado text-status-ocupado-foreground",
          )}
        >
          <Icon className="size-4" />
        </span>
        <h3 className="font-heading text-base font-medium text-foreground">
          {tipo === "entrada" ? "Entradas de hoje" : "Saídas de hoje"}
        </h3>
        <span className="ml-auto text-sm text-muted-foreground">{itens.length}</span>
      </div>

      {itens.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          {tipo === "entrada" ? "Nenhuma entrada prevista para hoje." : "Nenhuma saída prevista para hoje."}
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {itens.map((item) => (
            <li
              key={item.reservaId}
              className="flex items-center justify-between gap-3 rounded-xl bg-muted/60 px-3.5 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">{item.hospedeNome}</p>
                <p className="text-xs text-muted-foreground">{subtitulo(tipo, item)}</p>
              </div>
              <Badge
                variant="outline"
                className={cn(
                  "shrink-0 border-transparent text-xs",
                  item.statusPagamento === "pago" && "bg-status-livre text-status-livre-foreground",
                  item.statusPagamento === "parcial" && "bg-status-limpeza text-status-limpeza-foreground",
                  item.statusPagamento === "pendente" && "bg-status-ocupado text-status-ocupado-foreground",
                )}
              >
                {rotuloPagamento[item.statusPagamento]}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
