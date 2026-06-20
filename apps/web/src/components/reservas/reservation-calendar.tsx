"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { addDias, dataDeHoje, diasEntre, paraISO } from "@/lib/mock-data";
import { origemInfo } from "@/components/bloqueios/origem-info";
import { BloqueioDetalhesDialog } from "@/components/bloqueios/bloqueio-detalhes-dialog";
import type { BloqueioExterno, Quarto, Reserva, StatusReserva } from "@/lib/types";

const NUM_DIAS = 14;

const estiloStatus: Record<StatusReserva, string> = {
  "em-andamento": "bg-primary text-primary-foreground",
  confirmada: "bg-accent text-accent-foreground border border-primary/25",
  finalizada: "bg-muted text-muted-foreground",
  cancelada: "bg-destructive/10 text-destructive line-through",
};

const estiloBloqueio = "border border-dashed border-status-ocupado-foreground/60 bg-status-ocupado/45 text-status-ocupado-foreground";

const legenda: { status: StatusReserva; label: string }[] = [
  { status: "em-andamento", label: "Hospedado agora" },
  { status: "confirmada", label: "Confirmada" },
  { status: "finalizada", label: "Finalizada" },
  { status: "cancelada", label: "Cancelada" },
];

export function ReservationCalendar({
  quartos,
  reservas,
  bloqueios,
  onBloqueioRemovido,
}: {
  quartos: Quarto[];
  reservas: Reserva[];
  bloqueios: BloqueioExterno[];
  onBloqueioRemovido: (id: string) => void;
}) {
  const [offset, setOffset] = useState(0);
  const [bloqueioSelecionado, setBloqueioSelecionado] = useState<BloqueioExterno | undefined>(undefined);
  const hoje = dataDeHoje();
  const inicioJanela = addDias(hoje, offset);
  const inicioJanelaISO = paraISO(inicioJanela);

  const dias = Array.from({ length: NUM_DIAS }, (_, i) => addDias(inicioJanela, i));

  const rotuloPeriodo = `${dias[0].toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })} – ${dias[
    NUM_DIAS - 1
  ].toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}`;

  const fimJanelaISO = paraISO(dias[NUM_DIAS - 1]);

  const reservasNaJanela = (quartoId: string) =>
    reservas.filter((res) => {
      if (res.quartoId !== quartoId) return false;
      return res.checkOut > inicioJanelaISO && res.checkIn <= fimJanelaISO;
    });

  const bloqueiosNaJanela = (quartoId: string) =>
    bloqueios.filter((b) => {
      if (b.quartoId !== quartoId) return false;
      const checkIn = b.dataInicio.slice(0, 10);
      const checkOut = b.dataFim.slice(0, 10);
      return checkOut > inicioJanelaISO && checkIn <= fimJanelaISO;
    });

  return (
    <div className="rounded-2xl border border-border/70 bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-5 py-4">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon-sm" onClick={() => setOffset((o) => o - 7)} aria-label="Semana anterior">
            <ChevronLeft className="size-4" />
          </Button>
          <span className="min-w-[9.5rem] text-center font-heading text-sm font-medium text-foreground">
            {rotuloPeriodo}
          </span>
          <Button variant="outline" size="icon-sm" onClick={() => setOffset((o) => o + 7)} aria-label="Próxima semana">
            <ChevronRight className="size-4" />
          </Button>
          {offset !== 0 && (
            <Button variant="ghost" size="sm" onClick={() => setOffset(0)}>
              Hoje
            </Button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {legenda.map((item) => (
            <span key={item.status} className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className={cn("size-2.5 rounded-full", estiloStatus[item.status].split(" ")[0])} />
              {item.label}
            </span>
          ))}
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="size-2.5 rounded-full border border-dashed border-status-ocupado-foreground/60 bg-status-ocupado/45" />
            Bloqueio externo (Booking/Airbnb)
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div
          className="grid min-w-[960px]"
          style={{
            gridTemplateColumns: `160px repeat(${NUM_DIAS}, minmax(64px, 1fr))`,
          }}
        >
          <div className="sticky left-0 z-20 bg-card px-3 py-2.5 text-xs font-medium text-muted-foreground">
            Quarto
          </div>
          {dias.map((dia) => {
            const isHoje = paraISO(dia) === paraISO(hoje);
            return (
              <div
                key={dia.toISOString()}
                className={cn(
                  "border-l border-border/60 px-1.5 py-2.5 text-center text-xs",
                  isHoje ? "bg-accent/40 font-semibold text-accent-foreground" : "text-muted-foreground",
                )}
              >
                <div className="capitalize">{dia.toLocaleDateString("pt-BR", { weekday: "short" })}</div>
                <div className="font-heading text-sm text-foreground">{dia.getDate()}</div>
              </div>
            );
          })}

          {quartos.map((quarto, rowIndex) => {
            const rowReservas = reservasNaJanela(quarto.id);
            const rowBloqueios = bloqueiosNaJanela(quarto.id);
            return (
              <FragmentRow
                key={quarto.id}
                quartoNome={quarto.nome}
                rowIndex={rowIndex}
                numDias={NUM_DIAS}
                reservasDoQuarto={rowReservas}
                bloqueiosDoQuarto={rowBloqueios}
                inicioJanelaISO={inicioJanelaISO}
                fimJanelaISO={fimJanelaISO}
                onClickBloqueio={setBloqueioSelecionado}
              />
            );
          })}
        </div>
      </div>

      <BloqueioDetalhesDialog
        bloqueio={bloqueioSelecionado}
        onOpenChange={(open) => !open && setBloqueioSelecionado(undefined)}
        onRemovido={onBloqueioRemovido}
      />
    </div>
  );
}

function FragmentRow({
  quartoNome,
  rowIndex,
  numDias,
  reservasDoQuarto,
  bloqueiosDoQuarto,
  inicioJanelaISO,
  fimJanelaISO,
  onClickBloqueio,
}: {
  quartoNome: string;
  rowIndex: number;
  numDias: number;
  reservasDoQuarto: Reserva[];
  bloqueiosDoQuarto: BloqueioExterno[];
  inicioJanelaISO: string;
  fimJanelaISO: string;
  onClickBloqueio: (bloqueio: BloqueioExterno) => void;
}) {
  const linha = rowIndex + 2;

  return (
    <>
      <div
        className="sticky left-0 z-20 flex items-center border-t border-border/60 bg-card px-3 py-3 text-sm font-medium text-foreground"
        style={{ gridRow: linha, gridColumn: 1 }}
      >
        {quartoNome}
      </div>
      {Array.from({ length: numDias }, (_, i) => (
        <div
          key={i}
          className="border-t border-l border-border/40"
          style={{ gridRow: linha, gridColumn: i + 2 }}
        />
      ))}
      {reservasDoQuarto.map((res) => {
        const inicioOffset = Math.max(0, diasEntre(inicioJanelaISO, res.checkIn));
        const fimOffset = Math.min(numDias, diasEntre(inicioJanelaISO, res.checkOut));
        const colInicio = inicioOffset + 2;
        const colFim = fimOffset + 2;
        if (colFim <= colInicio) return null;
        const cortadoInicio = res.checkIn < inicioJanelaISO;
        const cortadoFim = res.checkOut > fimJanelaISO;

        return (
          <div
            key={res.id}
            title={`${res.hospede} · ${res.checkIn} a ${res.checkOut}`}
            className={cn(
              "z-10 m-1.5 flex items-center truncate rounded-lg px-2.5 py-2 text-xs font-medium",
              estiloStatus[res.status],
              cortadoInicio && "rounded-l-none",
              cortadoFim && "rounded-r-none",
            )}
            style={{ gridRow: linha, gridColumn: `${colInicio} / ${colFim}` }}
          >
            {res.hospede}
          </div>
        );
      })}
      {bloqueiosDoQuarto.map((bloqueio) => {
        const checkIn = bloqueio.dataInicio.slice(0, 10);
        const checkOut = bloqueio.dataFim.slice(0, 10);
        const inicioOffset = Math.max(0, diasEntre(inicioJanelaISO, checkIn));
        const fimOffset = Math.min(numDias, diasEntre(inicioJanelaISO, checkOut));
        const colInicio = inicioOffset + 2;
        const colFim = fimOffset + 2;
        if (colFim <= colInicio) return null;
        const cortadoInicio = checkIn < inicioJanelaISO;
        const cortadoFim = checkOut > fimJanelaISO;

        return (
          <button
            key={bloqueio.id}
            type="button"
            title={`${origemInfo[bloqueio.origem].label} · ${checkIn} a ${checkOut}`}
            onClick={() => onClickBloqueio(bloqueio)}
            className={cn(
              "z-10 mx-1.5 mb-1.5 flex h-3.5 items-center self-end truncate rounded px-2 text-[0.65rem] font-medium",
              estiloBloqueio,
              cortadoInicio && "rounded-l-none",
              cortadoFim && "rounded-r-none",
            )}
            style={{ gridRow: linha, gridColumn: `${colInicio} / ${colFim}` }}
          >
            {origemInfo[bloqueio.origem].label}
          </button>
        );
      })}
    </>
  );
}
