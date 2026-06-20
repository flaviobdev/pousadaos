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
import { ApiError, editarValorReserva } from "@/lib/api";
import type { PagamentoPendente } from "@/lib/types";

function EditarValorConteudo({
  reserva,
  onOpenChange,
  onSalvo,
}: {
  reserva: PagamentoPendente;
  onOpenChange: (open: boolean) => void;
  onSalvo: () => void;
}) {
  const [valorTotal, setValorTotal] = useState(String(reserva.valorTotal));
  const [motivo, setMotivo] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");

    const valorNum = Number(valorTotal.replace(",", "."));
    if (!Number.isFinite(valorNum) || valorNum < 0) {
      setErro("O valor não pode ser negativo.");
      return;
    }

    setSalvando(true);
    try {
      await editarValorReserva(reserva.id, { valorTotal: valorNum, motivo: motivo.trim() || undefined });
      toast.success("Valor da reserva atualizado.");
      onSalvo();
      onOpenChange(false);
    } catch (error) {
      setErro(error instanceof ApiError ? error.message : "Não foi possível atualizar o valor.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>Editar valor de {reserva.hospedeNome}</DialogTitle>
        <DialogDescription>
          Ajuste o valor total da reserva e, se quiser, registre o motivo da alteração.
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 py-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="novo-valor">Novo valor total</Label>
          <Input
            id="novo-valor"
            inputMode="decimal"
            value={valorTotal}
            onChange={(e) => setValorTotal(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="motivo">Motivo da alteração (opcional)</Label>
          <Input
            id="motivo"
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Ex.: desconto, ajuste de diária"
          />
        </div>
      </div>

      {erro && <p className="text-sm text-destructive">{erro}</p>}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancelar
        </Button>
        <Button type="submit" disabled={salvando}>
          {salvando ? "Salvando..." : "Salvar"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function EditarValorDialog({
  open,
  onOpenChange,
  reserva,
  onSalvo,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reserva?: PagamentoPendente;
  onSalvo: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        {open && reserva && (
          <EditarValorConteudo key={reserva.id} reserva={reserva} onOpenChange={onOpenChange} onSalvo={onSalvo} />
        )}
      </DialogContent>
    </Dialog>
  );
}
