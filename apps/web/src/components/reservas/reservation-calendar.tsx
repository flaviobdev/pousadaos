"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { addDias, dataDeHoje, diasEntre, paraISO } from "@/lib/mock-data";
import type { Quarto, Reserva, StatusReserva } from "@/lib/types";

const NUM_DIAS = 14;

const estiloStatus: Record<StatusReserva, string> = {
  "em-andamento": "bg-primary text-primary-foreground",
  confirmada: "bg-accent text-accent-foreground border border-primary/25",
  finalizada: "bg-muted text-muted-foreground",
  cancelada: "bg-destructive/10 text-destructive line-through",
};

const legenda: { status: StatusReserva; label: string }[] = [
  { status: "em-andamento", label: "Hospedado agora" },
  { status: "confirmada", label: "Confirmada" },
  { status: "finalizada", label: "Finalizada" },
  { status: "cancelada", label: "Cancelada" },
];

export function ReservationCalendar({ quartos, reservas }: { quartos: Quarto[]; reservas: Reserva[] }) {
  const [offset, setOffset] = useState(0);
  const hoje = dataDeHoje();
  const inicioJanela = addDias(hoje, offset);
  const inicioJanelaISO = paraISO(inicioJanela);

  const dias = Array.from({ length: NUM_DIAS }, (_, i) => addDias(inicioJanela, i));

  const rotuloPeriodo = `${dias[0].toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })} – ${dias[
    NUM_DIAS - 1
  ].toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}`;

  const reservasNaJanela = (quartoId: string) =>
    reservas.filter((res) => {
      if (res.quartoId !== quartoId) return false;
      const fimJanela = paraISO(dias[NUM_DIAS - 1]);
      return res.checkOut > inicioJanelaISO && res.checkIn <= fimJanela;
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
            return (
              <FragmentRow
                key={quarto.id}
                quartoNome={quarto.nome}
                rowIndex={rowIndex}
                numDias={NUM_DIAS}
                reservasDoQuarto={rowReservas}
                inicioJanelaISO={inicioJanelaISO}
                fimJanelaISO={paraISO(dias[NUM_DIAS - 1])}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

function FragmentRow({
  quartoNome,
  rowIndex,
  numDias,
  reservasDoQuarto,
  inicioJanelaISO,
  fimJanelaISO,
}: {
  quartoNome: string;
  rowIndex: number;
  numDias: number;
  reservasDoQuarto: Reserva[];
  inicioJanelaISO: string;
  fimJanelaISO: string;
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
    </>
  );
}
