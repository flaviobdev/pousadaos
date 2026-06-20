"use client";

import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ApiError, getPousada, updateWhatsapp } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { StatusInstanciaWhatsapp } from "@/lib/types";

export function WhatsappAutoSendCard({
  statusConexao,
}: {
  statusConexao: StatusInstanciaWhatsapp | null;
}) {
  const [ativo, setAtivo] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    getPousada()
      .then((p) => setAtivo(p.whatsappAtivo))
      .catch(() => toast.error("Não foi possível carregar a integração com WhatsApp."))
      .finally(() => setCarregando(false));
  }, []);

  const conectado = statusConexao === "open";
  const bloqueado = !conectado;

  async function alternar(novoValor: boolean) {
    setSalvando(true);
    try {
      await updateWhatsapp({ whatsappAtivo: novoValor });
      setAtivo(novoValor);
      toast.success("Configuração salva.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível salvar a configuração.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="max-w-2xl rounded-2xl border border-border/70 bg-card p-6">
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <MessageCircle className="size-4.5" />
        </span>
        <div>
          <p className="font-heading text-lg font-medium text-foreground">Envio automático por WhatsApp</p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Confirmações de reserva e lembretes de check-in são enviados automaticamente para o hóspede, usando
            o número conectado acima.
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between rounded-xl border border-border/70 bg-background/60 px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <span
            className={cn(
              "size-2 shrink-0 rounded-full",
              ativo && conectado ? "bg-status-livre-foreground motion-safe:animate-pulse" : "bg-muted-foreground/40",
            )}
          />
          <div>
            <p className="text-sm font-medium text-foreground">
              {ativo && conectado ? "Integração ativada" : "Integração desativada"}
            </p>
            <p className="text-xs text-muted-foreground">
              {bloqueado
                ? "Conecte o WhatsApp acima para ativar."
                : ativo
                  ? "Mensagens sendo enviadas automaticamente."
                  : "Ative para começar a enviar mensagens."}
            </p>
          </div>
        </div>

        <Tooltip>
          <TooltipTrigger render={<span className="inline-flex" />}>
            <Switch
              checked={ativo}
              disabled={bloqueado || carregando || salvando}
              onCheckedChange={alternar}
            />
          </TooltipTrigger>
          {bloqueado && <TooltipContent>Conecte o WhatsApp primeiro</TooltipContent>}
        </Tooltip>
      </div>
    </div>
  );
}
