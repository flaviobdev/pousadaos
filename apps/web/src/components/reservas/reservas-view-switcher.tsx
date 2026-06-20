"use client";

import { useState } from "react";
import { ReservationCalendar } from "./reservation-calendar";
import { ReservasList } from "./reservas-list";
import { cn } from "@/lib/utils";
import type { BloqueioExterno, Pousada, Quarto, Reserva, StatusInstanciaWhatsapp } from "@/lib/types";

type Visualizacao = "calendario" | "lista";

const opcoes: { value: Visualizacao; label: string }[] = [
  { value: "calendario", label: "Calendário" },
  { value: "lista", label: "Lista" },
];

export function ReservasViewSwitcher({
  quartos,
  reservas,
  bloqueios,
  pousada,
  whatsappStatus,
  onBloqueioRemovido,
  onReservaAtualizada,
}: {
  quartos: Quarto[];
  reservas: Reserva[];
  bloqueios: BloqueioExterno[];
  pousada: Pousada | null;
  whatsappStatus: StatusInstanciaWhatsapp | null;
  onBloqueioRemovido: (id: string) => void;
  onReservaAtualizada: (reserva: Reserva) => void;
}) {
  const [visualizacao, setVisualizacao] = useState<Visualizacao>("calendario");

  return (
    <div>
      <div className="mb-4 inline-flex w-fit items-center gap-1 rounded-lg bg-muted p-[3px]">
        {opcoes.map((opcao) => (
          <button
            key={opcao.value}
            type="button"
            onClick={() => setVisualizacao(opcao.value)}
            className={cn(
              "rounded-md px-3.5 py-1.5 text-sm font-medium transition-all",
              visualizacao === opcao.value
                ? "bg-background text-foreground shadow-sm"
                : "text-foreground/60 hover:text-foreground",
            )}
          >
            {opcao.label}
          </button>
        ))}
      </div>

      {visualizacao === "calendario" ? (
        <ReservationCalendar
          quartos={quartos}
          reservas={reservas}
          bloqueios={bloqueios}
          onBloqueioRemovido={onBloqueioRemovido}
        />
      ) : (
        <ReservasList
          quartos={quartos}
          reservas={reservas}
          pousada={pousada}
          whatsappStatus={whatsappStatus}
          onReservaAtualizada={onReservaAtualizada}
        />
      )}
    </div>
  );
}
