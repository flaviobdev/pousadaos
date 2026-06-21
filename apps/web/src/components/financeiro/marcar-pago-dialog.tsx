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
import { ApiError, atualizarPagamentoReserva } from "@/lib/api";
import { formatarMoedaDetalhada } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import type { PagamentoPendente } from "@/lib/types";

function MarcarPagoConteudo({
  reserva,
  onOpenChange,
  onConfirmado,
}: {
  reserva: PagamentoPendente;
  onOpenChange: (open: boolean) => void;
  onConfirmado: () => void;
}) {
  const [tipo, setTipo] = useState<"total" | "parcial">("total");
  const [valorPago, setValorPago] = useState(reserva.valorPago ? String(reserva.valorPago) : "");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function confirmar() {
    setErro("");

    const valorPagoNum = tipo === "total" ? reserva.valorTotal : Number(valorPago.replace(",", "."));

    if (tipo === "parcial" && (!Number.isFinite(valorPagoNum) || valorPagoNum <= 0)) {
      setErro("Informe um valor pago válido.");
      return;
    }
    if (valorPagoNum > reserva.valorTotal) {
      setErro("O valor pago não pode ser maior que o valor total.");
      return;
    }

    setSalvando(true);
    try {
      await atualizarPagamentoReserva(reserva.id, {
        pagamento: tipo === "total" ? "PAGO" : "PAGO_PARCIAL",
        valorPago: valorPagoNum,
      });
      toast.success("Pagamento atualizado.");
      onConfirmado();
      onOpenChange(false);
    } catch (error) {
      setErro(error instanceof ApiError ? error.message : "Não foi possível atualizar o pagamento.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Marcar pagamento de {reserva.hospedeNome}</DialogTitle>
        <DialogDescription>
          Valor total da reserva: {formatarMoedaDetalhada(reserva.valorTotal)}
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-4 py-1">
        <div className="inline-flex w-fit items-center gap-1 rounded-lg bg-muted p-[3px]">
          {(["total", "parcial"] as const).map((opcao) => (
            <button
              key={opcao}
              type="button"
              onClick={() => setTipo(opcao)}
              className={cn(
                "rounded-md px-3.5 py-1.5 text-sm font-medium transition-all",
                tipo === opcao
                  ? "bg-background text-foreground shadow-sm"
                  : "text-foreground/60 hover:text-foreground",
              )}
            >
              {opcao === "total" ? "Pago total" : "Pago parcial"}
            </button>
          ))}
        </div>

        {tipo === "parcial" && (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="valor-pago">Valor pago</Label>
            <Input
              id="valor-pago"
              inputMode="decimal"
              value={valorPago}
              onChange={(e) => setValorPago(e.target.value)}
              placeholder="0,00"
            />
          </div>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        Quer anexar o comprovante? Você pode fazer isso na tela de Reservas, no detalhe dessa
        reserva.
      </p>

      {erro && <p className="text-sm text-destructive">{erro}</p>}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancelar
        </Button>
        <Button type="button" onClick={confirmar} disabled={salvando}>
          {salvando ? "Salvando..." : "Confirmar"}
        </Button>
      </DialogFooter>
    </>
  );
}

export function MarcarPagoDialog({
  open,
  onOpenChange,
  reserva,
  onConfirmado,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reserva?: PagamentoPendente;
  onConfirmado: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        {open && reserva && (
          <MarcarPagoConteudo
            key={reserva.id}
            reserva={reserva}
            onOpenChange={onOpenChange}
            onConfirmado={onConfirmado}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
