"use client";

import { useState } from "react";
import { BellRing } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { MarcarPagoDialog } from "@/components/financeiro/marcar-pago-dialog";
import { ReservaDetalheDialog } from "@/components/reservas/reserva-detalhe-dialog";
import { ApiError, getReserva } from "@/lib/api";
import { formatarDataDeReferencia, formatarMoedaDetalhada } from "@/lib/mock-data";
import type { PagamentoPendente, PagamentoPendenteHoje, Quarto, Reserva, StatusPagamentoFinanceiro } from "@/lib/types";

const STATUS_PAGAMENTO_FINANCEIRO: Record<Reserva["statusPagamento"], StatusPagamentoFinanceiro> = {
  pago: "PAGO",
  parcial: "PAGO_PARCIAL",
  pendente: "PENDENTE",
};

function paraPagamentoPendente(reserva: Reserva, quartos: Quarto[]): PagamentoPendente {
  return {
    id: reserva.id,
    hospedeNome: reserva.hospede,
    quartoNome: quartos.find((quarto) => quarto.id === reserva.quartoId)?.nome ?? "",
    valorTotal: reserva.valorTotal,
    valorPago: null,
    dataEntrada: reserva.checkIn,
    dataSaida: reserva.checkOut,
    pagamento: STATUS_PAGAMENTO_FINANCEIRO[reserva.statusPagamento],
  };
}

export function PagamentosPendentesHojeSection({
  pendentes,
  quartos,
  onAtualizado,
}: {
  pendentes: PagamentoPendenteHoje[];
  quartos: Quarto[];
  onAtualizado: () => void;
}) {
  const [reservaParaPagar, setReservaParaPagar] = useState<PagamentoPendente | undefined>();
  const [reservaDetalhe, setReservaDetalhe] = useState<Reserva | undefined>();
  const [abrindoId, setAbrindoId] = useState<string | undefined>();

  async function abrirPagamento(pendente: PagamentoPendenteHoje) {
    setAbrindoId(pendente.reservaId);
    try {
      const reserva = await getReserva(pendente.reservaId);
      if (reserva.valorSinal !== null) {
        setReservaDetalhe(reserva);
      } else {
        setReservaParaPagar(paraPagamentoPendente(reserva, quartos));
      }
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível abrir a reserva.");
    } finally {
      setAbrindoId(undefined);
    }
  }

  return (
    <div className="min-w-0 rounded-2xl border border-border/70 bg-card px-5 py-5">
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-lg bg-status-ocupado text-status-ocupado-foreground">
          <BellRing className="size-4" />
        </span>
        <h3 className="font-heading text-base font-medium text-foreground">Pagamentos pendentes</h3>
        <span className="ml-auto text-sm text-muted-foreground">{pendentes.length}</span>
      </div>

      {pendentes.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Nenhum pagamento pendente. Tudo em dia!</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {pendentes.map((pendente) => (
            <li
              key={pendente.reservaId}
              className="flex flex-col gap-2 rounded-xl bg-muted/60 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">{pendente.hospedeNome}</p>
                <p className="text-xs text-muted-foreground">
                  Prazo {formatarDataDeReferencia(pendente.dataLimite)}
                </p>
              </div>
              <div className="flex items-center justify-between gap-3 sm:shrink-0 sm:justify-end">
                <span className="font-mono text-sm font-medium tabular-nums text-foreground">
                  {formatarMoedaDetalhada(pendente.valorPendente)}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={abrindoId === pendente.reservaId}
                  onClick={() => abrirPagamento(pendente)}
                >
                  {abrindoId === pendente.reservaId ? "Abrindo..." : "Marcar como pago"}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <MarcarPagoDialog
        open={Boolean(reservaParaPagar)}
        onOpenChange={(open) => !open && setReservaParaPagar(undefined)}
        reserva={reservaParaPagar}
        onConfirmado={onAtualizado}
      />
      <ReservaDetalheDialog
        open={Boolean(reservaDetalhe)}
        onOpenChange={(open) => !open && setReservaDetalhe(undefined)}
        reserva={reservaDetalhe}
        pousada={null}
        whatsappStatus={null}
        onAtualizado={(atualizada) => {
          setReservaDetalhe(atualizada);
          onAtualizado();
        }}
      />
    </div>
  );
}
