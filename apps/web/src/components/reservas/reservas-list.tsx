"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Pagination } from "@/components/ui/pagination";
import { cn } from "@/lib/utils";
import { formatarDataNumerica, formatarMoeda } from "@/lib/mock-data";
import { ReservaDetalheDialog } from "./reserva-detalhe-dialog";
import type { Pousada, Quarto, Reserva, StatusInstanciaWhatsapp, StatusReserva } from "@/lib/types";

const estiloStatus: Record<StatusReserva, string> = {
  "em-andamento": "bg-primary text-primary-foreground",
  confirmada: "bg-accent text-accent-foreground",
  finalizada: "bg-muted text-muted-foreground",
  cancelada: "bg-destructive/10 text-destructive",
};

const rotuloStatus: Record<StatusReserva, string> = {
  "em-andamento": "Hospedado agora",
  confirmada: "Confirmada",
  finalizada: "Finalizada",
  cancelada: "Cancelada",
};

const rotuloPagamento: Record<Reserva["statusPagamento"], string> = {
  pago: "Pago",
  parcial: "Pago parcial",
  pendente: "Pendente",
};

const filtrosStatus: { value: StatusReserva | "todas"; label: string }[] = [
  { value: "todas", label: "Todas" },
  { value: "confirmada", label: "Confirmadas" },
  { value: "em-andamento", label: "Hospedados agora" },
  { value: "finalizada", label: "Finalizadas" },
  { value: "cancelada", label: "Canceladas" },
];

const LIMITE_POR_PAGINA = 10;

export function ReservasList({
  quartos,
  reservas,
  pousada,
  whatsappStatus,
  onReservaAtualizada,
}: {
  quartos: Quarto[];
  reservas: Reserva[];
  pousada: Pousada | null;
  whatsappStatus: StatusInstanciaWhatsapp | null;
  onReservaAtualizada: (reserva: Reserva) => void;
}) {
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState<StatusReserva | "todas">("todas");
  const [reservaSelecionada, setReservaSelecionada] = useState<Reserva | undefined>();
  const [pagina, setPagina] = useState(1);
  const [filtrosAnteriores, setFiltrosAnteriores] = useState({ busca, filtroStatus });

  const lista = useMemo(() => {
    const buscaNormalizada = busca.trim().toLowerCase();
    return reservas
      .filter((r) => filtroStatus === "todas" || r.status === filtroStatus)
      .filter((r) => {
        if (!buscaNormalizada) return true;
        const quarto = quartos.find((q) => q.id === r.quartoId);
        return (
          r.hospede.toLowerCase().includes(buscaNormalizada) ||
          Boolean(quarto?.nome.toLowerCase().includes(buscaNormalizada))
        );
      })
      .sort((a, b) => a.checkIn.localeCompare(b.checkIn));
  }, [reservas, quartos, busca, filtroStatus]);

  if (filtrosAnteriores.busca !== busca || filtrosAnteriores.filtroStatus !== filtroStatus) {
    setFiltrosAnteriores({ busca, filtroStatus });
    setPagina(1);
  }

  const listaPaginada = useMemo(
    () => lista.slice((pagina - 1) * LIMITE_POR_PAGINA, pagina * LIMITE_POR_PAGINA),
    [lista, pagina],
  );

  return (
    <div className="rounded-2xl border border-border/70 bg-card">
      <div className="flex flex-col gap-3 border-b border-border/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por hóspede ou quarto..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-8"
          />
        </div>
        <div className="flex w-full items-center gap-1 overflow-x-auto rounded-lg bg-muted p-[3px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:w-fit">
          {filtrosStatus.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFiltroStatus(f.value)}
              className={cn(
                "shrink-0 rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-all",
                filtroStatus === f.value
                  ? "bg-background text-foreground shadow-sm"
                  : "text-foreground/60 hover:text-foreground",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {lista.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-muted-foreground">
          Nenhuma reserva encontrada com esses filtros.
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Hóspede</TableHead>
              <TableHead>Quarto</TableHead>
              <TableHead>Check-in</TableHead>
              <TableHead>Check-out</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Pagamento</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {listaPaginada.map((reserva) => {
              const quarto = quartos.find((q) => q.id === reserva.quartoId);
              return (
                <TableRow
                  key={reserva.id}
                  className="cursor-pointer"
                  onClick={() => setReservaSelecionada(reserva)}
                >
                  <TableCell className="font-medium text-foreground">{reserva.hospede}</TableCell>
                  <TableCell className="text-muted-foreground">{quarto?.nome ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatarDataNumerica(reserva.checkIn)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatarDataNumerica(reserva.checkOut)}
                  </TableCell>
                  <TableCell className="text-foreground">{formatarMoeda(reserva.valorTotal)}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {rotuloPagamento[reserva.statusPagamento]}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn("border-transparent", estiloStatus[reserva.status])}>
                      {rotuloStatus[reserva.status]}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}

      <Pagination page={pagina} total={lista.length} limit={LIMITE_POR_PAGINA} onPageChange={setPagina} />

      <ReservaDetalheDialog
        open={Boolean(reservaSelecionada)}
        onOpenChange={(open) => !open && setReservaSelecionada(undefined)}
        reserva={reservaSelecionada}
        pousada={pousada}
        whatsappStatus={whatsappStatus}
        onAtualizado={(atualizada) => {
          setReservaSelecionada(atualizada);
          onReservaAtualizada(atualizada);
        }}
      />
    </div>
  );
}
