import { EllipsisVertical, LockKeyhole, Pencil, Trash2, Users } from "lucide-react";
import type { BloqueioExterno, Quarto, Reserva, StatusQuarto } from "@/lib/types";
import { StatusBadge, statusInfo } from "./status-badge";
import { Badge } from "@/components/ui/badge";
import { formatarMoeda, formatarDataCurta } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { origemInfo } from "@/components/bloqueios/origem-info";

const statusOptions: StatusQuarto[] = ["livre", "ocupado", "limpeza", "manutencao"];

export function QuartoCard({
  quarto,
  reservaAtual,
  bloqueioAtivo,
  podeGerenciar = false,
  podeAlterarStatus = false,
  onEditar,
  onExcluir,
  onAlterarStatus,
  atualizandoStatus = false,
}: {
  quarto: Quarto;
  reservaAtual?: Reserva;
  bloqueioAtivo?: BloqueioExterno;
  podeGerenciar?: boolean;
  podeAlterarStatus?: boolean;
  onEditar?: (quarto: Quarto) => void;
  onExcluir?: (quarto: Quarto) => void;
  onAlterarStatus?: (quarto: Quarto, novoStatus: StatusQuarto) => void;
  atualizandoStatus?: boolean;
}) {
  return (
    <div className="flex flex-col rounded-2xl border border-border/70 bg-card px-5 py-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {quarto.categoria}
          </p>
          <h3 className="font-heading text-lg font-medium text-foreground">{quarto.nome}</h3>
        </div>
        <div className="flex items-center gap-1.5">
          {bloqueioAtivo && (
            <Badge variant="outline" className="gap-1 text-muted-foreground">
              <LockKeyhole className="size-3" />
              Bloqueado ({origemInfo[bloqueioAtivo.origem].label})
            </Badge>
          )}
          <StatusBadge status={quarto.status} />
          {podeGerenciar && (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
                <EllipsisVertical />
                <span className="sr-only">Ações do quarto</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEditar?.(quarto)}>
                  <Pencil />
                  Editar
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onClick={() => onExcluir?.(quarto)}>
                  <Trash2 />
                  Excluir
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3 text-sm text-muted-foreground">
        <span className="flex items-center gap-1">
          <Users className="size-3.5" />
          {quarto.capacidade} {quarto.capacidade === 1 ? "hóspede" : "hóspedes"}
        </span>
        <span aria-hidden="true">·</span>
        {quarto.precoAltaTemporada ? (
          <span>
            {formatarMoeda(quarto.diaria)} baixa · {formatarMoeda(quarto.precoAltaTemporada)} alta temporada
          </span>
        ) : (
          <span>{formatarMoeda(quarto.diaria)}/noite (sem sazonalidade)</span>
        )}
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

      {podeAlterarStatus && (
        <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-border/70 pt-3.5">
          <Label htmlFor={`quarto-status-${quarto.id}`} className="text-sm text-foreground">
            Status do quarto
          </Label>
          <Select
            value={quarto.status}
            disabled={atualizandoStatus}
            onValueChange={(valor) => onAlterarStatus?.(quarto, valor as StatusQuarto)}
          >
            <SelectTrigger id={`quarto-status-${quarto.id}`} size="sm" className="w-36">
              <SelectValue>{(valor: StatusQuarto) => statusInfo[valor].label}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((status) => (
                <SelectItem key={status} value={status}>
                  {statusInfo[status].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
}
