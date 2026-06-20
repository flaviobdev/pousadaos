import { LogIn, LogOut } from "lucide-react";
import type { Quarto, Reserva } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const rotuloPagamento: Record<Reserva["statusPagamento"], string> = {
  pago: "Pago",
  parcial: "Pago parcial",
  pendente: "Pendente",
};

export function MovimentoList({
  tipo,
  reservas,
  quartos,
}: {
  tipo: "entrada" | "saida";
  reservas: Reserva[];
  quartos: Quarto[];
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
        <span className="ml-auto text-sm text-muted-foreground">{reservas.length}</span>
      </div>

      {reservas.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          {tipo === "entrada" ? "Nenhuma entrada prevista para hoje." : "Nenhuma saída prevista para hoje."}
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {reservas.map((reserva) => {
            const quarto = quartos.find((q) => q.id === reserva.quartoId);
            return (
              <li
                key={reserva.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-muted/60 px-3.5 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{reserva.hospede}</p>
                  <p className="text-xs text-muted-foreground">
                    {quarto?.nome} · {reserva.numHospedes}{" "}
                    {reserva.numHospedes === 1 ? "hóspede" : "hóspedes"}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className={cn(
                    "shrink-0 border-transparent text-xs",
                    reserva.statusPagamento === "pago" && "bg-status-livre text-status-livre-foreground",
                    reserva.statusPagamento === "parcial" && "bg-status-limpeza text-status-limpeza-foreground",
                    reserva.statusPagamento === "pendente" && "bg-status-ocupado text-status-ocupado-foreground",
                  )}
                >
                  {rotuloPagamento[reserva.statusPagamento]}
                </Badge>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
