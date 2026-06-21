"use client";

import { useState } from "react";
import { BellRing, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PagamentoStatusBadge } from "./pagamento-status-badge";
import { MarcarPagoDialog } from "./marcar-pago-dialog";
import { EditarValorDialog } from "./editar-valor-dialog";
import { ReservaDetalheDialog } from "@/components/reservas/reserva-detalhe-dialog";
import { ApiError, getReserva } from "@/lib/api";
import { formatarDataDeReferencia, formatarMoedaDetalhada, hojeISO } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import type { PagamentoPendente, Reserva } from "@/lib/types";

function estaAtrasado(dataEntrada: string): boolean {
  // Comparação por data (string), não por instante — dataEntrada chega como meia-noite UTC e uma
  // comparação de Date "agora vs. essa data" marcaria check-ins de hoje como atrasados em fusos
  // atrás de UTC (ex.: America/Sao_Paulo).
  return dataEntrada.slice(0, 10) < hojeISO();
}

export function PagamentosPendentesSection({
  pendentes,
  onAtualizado,
}: {
  pendentes: PagamentoPendente[];
  onAtualizado: () => void;
}) {
  const [reservaParaPagar, setReservaParaPagar] = useState<PagamentoPendente | undefined>();
  const [reservaParaEditar, setReservaParaEditar] = useState<PagamentoPendente | undefined>();
  const [reservaDetalhe, setReservaDetalhe] = useState<Reserva | undefined>();
  const [abrindoId, setAbrindoId] = useState<string | undefined>();

  // Reservas com sinal definido têm o fluxo completo (forma de pagamento + comprovante via
  // Cloudinary) já implementado em Reservas — reaproveita o mesmo modal em vez de duplicar lógica
  // de upload aqui. Só cai no modal simples (sem comprovante) quando a reserva nunca teve sinal
  // definido, caso em que aquele fluxo nem se aplica.
  async function abrirPagamento(pendente: PagamentoPendente) {
    setAbrindoId(pendente.id);
    try {
      const reserva = await getReserva(pendente.id);
      if (reserva.valorSinal !== null) {
        setReservaDetalhe(reserva);
      } else {
        setReservaParaPagar(pendente);
      }
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível abrir a reserva.");
    } finally {
      setAbrindoId(undefined);
    }
  }

  return (
    <div className="rounded-2xl border border-border/70 bg-card">
      <div className="flex items-center gap-2.5 px-5 pt-5">
        <span className="flex size-8 items-center justify-center rounded-lg bg-status-ocupado text-status-ocupado-foreground">
          <BellRing className="size-4" />
        </span>
        <h3 className="font-heading text-base font-medium text-foreground">Pagamentos pendentes</h3>
        <span className="ml-auto text-sm text-muted-foreground">{pendentes.length}</span>
      </div>

      {pendentes.length === 0 ? (
        <p className="px-5 py-6 text-sm text-muted-foreground">Nenhum pagamento pendente. Tudo em dia!</p>
      ) : (
        <>
          <ul className="flex flex-col gap-3 p-4 md:hidden">
            {pendentes.map((reserva) => {
              const atrasado = estaAtrasado(reserva.dataEntrada);
              return (
                <li
                  key={reserva.id}
                  className={cn(
                    "rounded-xl border-l-[3px] bg-muted/40 px-3.5 py-3",
                    atrasado ? "border-l-destructive" : "border-l-status-ocupado",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-foreground">{reserva.hospedeNome}</p>
                    <PagamentoStatusBadge status={reserva.pagamento} />
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {reserva.quartoNome} · check-in {formatarDataDeReferencia(reserva.dataEntrada)}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-medium tabular-nums text-foreground">
                      {formatarMoedaDetalhada(reserva.valorTotal)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setReservaParaEditar(reserva)}
                      >
                        <Pencil />
                        <span className="sr-only">Editar valor</span>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={abrindoId === reserva.id}
                        onClick={() => abrirPagamento(reserva)}
                      >
                        {abrindoId === reserva.id ? "Abrindo..." : "Marcar como pago"}
                      </Button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Hóspede</TableHead>
                  <TableHead>Quarto</TableHead>
                  <TableHead>Check-in</TableHead>
                  <TableHead>Valor total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendentes.map((reserva) => {
                  const atrasado = estaAtrasado(reserva.dataEntrada);
                  return (
                    <TableRow
                      key={reserva.id}
                      className={cn("border-l-[3px]", atrasado ? "border-l-destructive" : "border-l-status-ocupado")}
                    >
                      <TableCell className="font-medium text-foreground">{reserva.hospedeNome}</TableCell>
                      <TableCell className="text-muted-foreground">{reserva.quartoNome}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatarDataDeReferencia(reserva.dataEntrada)}
                      </TableCell>
                      <TableCell className="font-mono tabular-nums text-foreground">
                        {formatarMoedaDetalhada(reserva.valorTotal)}
                      </TableCell>
                      <TableCell>
                        <PagamentoStatusBadge status={reserva.pagamento} />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            title="Editar valor"
                            onClick={() => setReservaParaEditar(reserva)}
                          >
                            <Pencil />
                            <span className="sr-only">Editar valor</span>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={abrindoId === reserva.id}
                            onClick={() => abrirPagamento(reserva)}
                          >
                            {abrindoId === reserva.id ? "Abrindo..." : "Marcar como pago"}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </>
      )}

      <MarcarPagoDialog
        open={Boolean(reservaParaPagar)}
        onOpenChange={(open) => !open && setReservaParaPagar(undefined)}
        reserva={reservaParaPagar}
        onConfirmado={onAtualizado}
      />
      <EditarValorDialog
        open={Boolean(reservaParaEditar)}
        onOpenChange={(open) => !open && setReservaParaEditar(undefined)}
        reserva={reservaParaEditar}
        onSalvo={onAtualizado}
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
