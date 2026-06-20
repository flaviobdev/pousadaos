"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ApiError, createBloqueioExterno } from "@/lib/api";
import { hojeISO } from "@/lib/mock-data";
import { origens } from "./origem-info";
import type { BloqueioExterno, OrigemBloqueio, Quarto } from "@/lib/types";

function BloqueioForm({
  quartos,
  quartoIdInicial,
  onOpenChange,
  onSalvo,
}: {
  quartos: Quarto[];
  quartoIdInicial?: string;
  onOpenChange: (open: boolean) => void;
  onSalvo: (bloqueio: BloqueioExterno) => void;
}) {
  const [quartoId, setQuartoId] = useState(quartoIdInicial ?? "");
  const [dataInicio, setDataInicio] = useState(hojeISO());
  const [dataFim, setDataFim] = useState(hojeISO());
  const [origem, setOrigem] = useState<OrigemBloqueio>("BOOKING");
  const [observacao, setObservacao] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");

    if (!quartoId) {
      setErro("Escolha um quarto.");
      return;
    }
    if (!dataInicio || !dataFim || dataFim <= dataInicio) {
      setErro("A data final precisa ser depois da data inicial.");
      return;
    }

    setSalvando(true);
    try {
      const bloqueio = await createBloqueioExterno({
        quartoId,
        dataInicio,
        dataFim,
        origem,
        observacao: observacao.trim() || undefined,
      });
      toast.success("Bloqueio externo registrado.");
      if (bloqueio.aviso) {
        toast.warning("Atenção: possível overbooking", { description: bloqueio.aviso.mensagem });
      }
      onSalvo(bloqueio);
      onOpenChange(false);
    } catch (error) {
      setErro(error instanceof ApiError ? error.message : "Não foi possível registrar o bloqueio.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>Bloquear data (canal externo)</DialogTitle>
        <DialogDescription>
          Registre uma reserva feita fora do sistema para não vender o mesmo quarto duas vezes.
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 py-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="bloqueio-quarto">Quarto</Label>
          <Select value={quartoId} onValueChange={(v) => setQuartoId(v ?? "")}>
            <SelectTrigger id="bloqueio-quarto" className="w-full">
              <SelectValue placeholder="Escolha um quarto">
                {(value: string | null) => quartos.find((q) => q.id === value)?.nome ?? "Escolha um quarto"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {quartos.map((q) => (
                <SelectItem key={q.id} value={q.id}>
                  {q.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="bloqueio-inicio">Data início</Label>
            <Input
              id="bloqueio-inicio"
              type="date"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="bloqueio-fim">Data fim</Label>
            <Input id="bloqueio-fim" type="date" value={dataFim} onChange={(e) => setDataFim(e.target.value)} />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="bloqueio-origem">Origem</Label>
          <Select value={origem} onValueChange={(v) => setOrigem(v as OrigemBloqueio)}>
            <SelectTrigger id="bloqueio-origem" className="w-full">
              <SelectValue>{(value: OrigemBloqueio) => origens.find((o) => o.value === value)?.label}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {origens.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="bloqueio-observacao">Observação (opcional)</Label>
          <Textarea
            id="bloqueio-observacao"
            placeholder="Ex.: reserva feita pelo Booking, hóspede chega à noite"
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
          />
        </div>
      </div>

      {erro && <p className="text-sm text-destructive">{erro}</p>}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancelar
        </Button>
        <Button type="submit" disabled={salvando}>
          {salvando ? "Salvando..." : "Confirmar bloqueio"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function BloqueioFormDialog({
  open,
  onOpenChange,
  quartos,
  quartoIdInicial,
  onSalvo,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quartos: Quarto[];
  quartoIdInicial?: string;
  onSalvo: (bloqueio: BloqueioExterno) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && (
          <BloqueioForm
            key={quartoIdInicial ?? "novo"}
            quartos={quartos}
            quartoIdInicial={quartoIdInicial}
            onOpenChange={onOpenChange}
            onSalvo={onSalvo}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
