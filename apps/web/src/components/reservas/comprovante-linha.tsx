"use client";

import { useState } from "react";
import Link from "next/link";
import { FileText, Paperclip, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ComprovanteUpload } from "./comprovante-upload";
import {
  ApiError,
  removerComprovanteRestante,
  removerComprovanteSinal,
  uploadComprovanteRestante,
  uploadComprovanteSinal,
} from "@/lib/api";
import type { Reserva } from "@/lib/types";

/** Linha de comprovante (sinal ou restante) na tela de detalhe da reserva. O estado (tem ou não
 * comprovante, e como anexar/ver) fica sempre visível — nada de depender de hover num ícone pra
 * descobrir que a função existe. */
export function ComprovanteLinha({
  tipo,
  reservaId,
  url,
  pago,
  onAtualizado,
}: {
  tipo: "sinal" | "restante";
  reservaId: string;
  url: string | null;
  pago: boolean;
  onAtualizado: (reserva: Reserva) => void;
}) {
  const [anexando, setAnexando] = useState(false);
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [progresso, setProgresso] = useState<number | null>(null);
  const [removendo, setRemovendo] = useState(false);

  const upload = tipo === "sinal" ? uploadComprovanteSinal : uploadComprovanteRestante;
  const remover = tipo === "sinal" ? removerComprovanteSinal : removerComprovanteRestante;

  async function enviar(novoArquivo: File) {
    setArquivo(novoArquivo);
    setProgresso(0);
    try {
      const atualizada = await upload(reservaId, novoArquivo, setProgresso);
      onAtualizado(atualizada);
      toast.success("Comprovante anexado.");
      setAnexando(false);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível enviar o comprovante.");
    } finally {
      setArquivo(null);
      setProgresso(null);
    }
  }

  async function removerArquivo() {
    setRemovendo(true);
    try {
      const atualizada = await remover(reservaId);
      onAtualizado(atualizada);
      toast.success("Comprovante removido.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível remover o comprovante.");
    } finally {
      setRemovendo(false);
    }
  }

  if (url) {
    return (
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 gap-1.5 px-2.5 text-xs text-muted-foreground"
          render={<Link href={url} target="_blank" rel="noopener noreferrer" />}
          nativeButton={false}
        >
          <FileText className="size-3.5" />
          Ver comprovante
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={removendo}
          onClick={removerArquivo}
          title="Remover comprovante"
        >
          <X className="size-3.5" />
          <span className="sr-only">Remover comprovante</span>
        </Button>
      </div>
    );
  }

  if (anexando) {
    return (
      <div className="w-full max-w-56">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-xs font-medium text-foreground">Comprovante</span>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => setAnexando(false)}
            title="Cancelar"
          >
            <X className="size-3.5" />
            <span className="sr-only">Cancelar</span>
          </Button>
        </div>
        <ComprovanteUpload
          arquivo={arquivo}
          onSelecionar={(novoArquivo) => novoArquivo && enviar(novoArquivo)}
          progresso={progresso}
        />
      </div>
    );
  }

  if (!pago) return null;

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 gap-1.5 border-primary/30 bg-primary/10 px-2.5 text-xs text-primary hover:bg-primary/15"
            onClick={() => setAnexando(true)}
          />
        }
      >
        <Paperclip className="size-3.5" />
        Anexar comprovante
      </TooltipTrigger>
      <TooltipContent>Pagamento confirmado sem comprovante anexado</TooltipContent>
    </Tooltip>
  );
}
