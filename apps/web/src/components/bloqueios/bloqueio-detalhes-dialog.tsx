"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { ApiError, deleteBloqueioExterno } from "@/lib/api";
import { formatarDataDeReferencia } from "@/lib/mock-data";
import { origemInfo } from "./origem-info";
import type { BloqueioExterno } from "@/lib/types";

export function BloqueioDetalhesDialog({
  bloqueio,
  onOpenChange,
  onRemovido,
}: {
  bloqueio: BloqueioExterno | undefined;
  onOpenChange: (open: boolean) => void;
  onRemovido: (id: string) => void;
}) {
  const router = useRouter();
  const [removendo, setRemovendo] = useState(false);

  async function handleRemover() {
    if (!bloqueio) return;
    setRemovendo(true);
    try {
      await deleteBloqueioExterno(bloqueio.id);
      toast.success("Bloqueio removido.");
      onRemovido(bloqueio.id);
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível remover o bloqueio.");
    } finally {
      setRemovendo(false);
    }
  }

  function handleTransformar() {
    if (!bloqueio) return;
    const query = new URLSearchParams({
      quartoId: bloqueio.quartoId,
      checkIn: bloqueio.dataInicio.slice(0, 10),
      checkOut: bloqueio.dataFim.slice(0, 10),
    });
    onOpenChange(false);
    router.push(`/app/reservas/nova?${query.toString()}`);
  }

  return (
    <Dialog open={Boolean(bloqueio)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        {bloqueio && (
          <>
            <DialogHeader>
              <DialogTitle>Bloqueio externo</DialogTitle>
              <DialogDescription>{origemInfo[bloqueio.origem].label}</DialogDescription>
            </DialogHeader>

            <div className="grid gap-2 py-2 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Quarto</span>
                <span className="font-medium text-foreground">{bloqueio.quartoNome}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Período</span>
                <span className="font-medium text-foreground">
                  {formatarDataDeReferencia(bloqueio.dataInicio)} – {formatarDataDeReferencia(bloqueio.dataFim)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Criado por</span>
                <span className="font-medium text-foreground">{bloqueio.criadoPorNome}</span>
              </div>
              {bloqueio.observacao && (
                <div className="flex flex-col gap-1 border-t border-border/70 pt-2">
                  <span className="text-muted-foreground">Observação</span>
                  <span className="text-foreground">{bloqueio.observacao}</span>
                </div>
              )}
            </div>

            <DialogFooter className="flex-col gap-2 sm:flex-row">
              <Button type="button" variant="destructive" onClick={handleRemover} disabled={removendo}>
                {removendo ? "Removendo..." : "Remover bloqueio"}
              </Button>
              <Button type="button" onClick={handleTransformar}>
                Transformar em reserva
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
