import { Users } from "lucide-react";
import type { Quarto } from "@/lib/types";
import { StatusBadge } from "./status-badge";
import { formatarMoeda, formatarDataCurta, getReservaAtualDoQuarto } from "@/lib/mock-data";

export function QuartoCard({ quarto }: { quarto: Quarto }) {
  const reservaAtual = getReservaAtualDoQuarto(quarto.id);

  return (
    <div className="flex flex-col rounded-2xl border border-border/70 bg-card px-5 py-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {quarto.categoria}
          </p>
          <h3 className="font-heading text-lg font-medium text-foreground">{quarto.nome}</h3>
        </div>
        <StatusBadge status={quarto.status} />
      </div>

      <div className="mt-3 flex items-center gap-3 text-sm text-muted-foreground">
        <span className="flex items-center gap-1">
          <Users className="size-3.5" />
          {quarto.capacidade} {quarto.capacidade === 1 ? "hóspede" : "hóspedes"}
        </span>
        <span aria-hidden="true">·</span>
        <span>{formatarMoeda(quarto.diaria)} / noite</span>
      </div>

      <div className="mt-3.5 flex flex-wrap gap-1.5">
        {quarto.comodidades.map((item) => (
          <span
            key={item}
            className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground"
          >
            {item}
          </span>
        ))}
      </div>

      <div className="mt-4 flex-1 rounded-xl bg-muted/60 px-3.5 py-3 text-sm">
        {reservaAtual ? (
          <>
            <p className="font-medium text-foreground">{reservaAtual.hospede}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Saída em {formatarDataCurta(reservaAtual.checkOut)}
            </p>
          </>
        ) : (
          <p className="text-muted-foreground">
            {quarto.status === "livre" && "Disponível para reserva"}
            {quarto.status === "limpeza" && "Aguardando arrumação"}
            {quarto.status === "manutencao" && "Fora de uso por manutenção"}
          </p>
        )}
      </div>
    </div>
  );
}
