"use client";

import { useState } from "react";
import { LogOut, Sparkles, Wrench } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ApiError, updateQuarto } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { MotivoLimpeza, QuartoParaLimpar } from "@/lib/types";

const motivoInfo: Record<MotivoLimpeza, { label: string; icon: typeof Wrench; badge: string }> = {
  checkout_hoje: { label: "Checkout hoje", icon: LogOut, badge: "bg-status-ocupado text-status-ocupado-foreground" },
  limpeza: { label: "Em limpeza", icon: Sparkles, badge: "bg-status-limpeza text-status-limpeza-foreground" },
  manutencao: { label: "Manutenção", icon: Wrench, badge: "bg-status-manutencao text-status-manutencao-foreground" },
};

export function QuartosParaLimparSection({
  quartos,
  onLimpo,
}: {
  quartos: QuartoParaLimpar[];
  onLimpo: (quartoId: string) => void;
}) {
  const [marcandoId, setMarcandoId] = useState<string | undefined>(undefined);

  async function marcarComoLimpo(quarto: QuartoParaLimpar) {
    setMarcandoId(quarto.quartoId);
    try {
      await updateQuarto(quarto.quartoId, { status: "livre" });
      toast.success(`"${quarto.quartoNome}" marcado como limpo.`);
      onLimpo(quarto.quartoId);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível atualizar o quarto.");
    } finally {
      setMarcandoId(undefined);
    }
  }

  return (
    <div className="min-w-0 rounded-2xl border border-border/70 bg-card px-5 py-5">
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-lg bg-status-limpeza text-status-limpeza-foreground">
          <Sparkles className="size-4" />
        </span>
        <h3 className="font-heading text-base font-medium text-foreground">Quartos para limpar</h3>
        <span className="ml-auto text-sm text-muted-foreground">{quartos.length}</span>
      </div>

      {quartos.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Nenhum quarto pendente de limpeza. Tudo certo!</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {quartos.map((quarto) => {
            const info = motivoInfo[quarto.motivo];
            const Icon = info.icon;
            return (
              <li
                key={quarto.quartoId}
                className="flex items-center justify-between gap-3 rounded-xl bg-muted/60 px-3.5 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{quarto.quartoNome}</p>
                  <Badge
                    variant="outline"
                    className={cn("mt-1 gap-1 border-transparent text-xs", info.badge)}
                  >
                    <Icon className="size-3.5" />
                    {info.label}
                  </Badge>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="shrink-0"
                  disabled={marcandoId === quarto.quartoId}
                  onClick={() => marcarComoLimpo(quarto)}
                >
                  {marcandoId === quarto.quartoId ? "Atualizando..." : "Marcar como limpo"}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
