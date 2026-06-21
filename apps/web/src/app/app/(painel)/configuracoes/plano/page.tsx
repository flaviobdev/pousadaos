"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DivisoriaPontilhada, ListaRecursos } from "@/components/planos/plano-card-pieces";
import { ApiError, getPlano, updatePlano } from "@/lib/api";
import { formatarMoeda, formatarMoedaDetalhada } from "@/lib/mock-data";
import { NOME_PLANO, PRECO_ANUAL_EQUIVALENTE_MENSAL, PRECO_ANUAL_TOTAL, PRECO_MENSAL, ECONOMIA_ANUAL } from "@/lib/pricing";
import { linkWhatsapp } from "@/lib/whatsapp";
import type { CicloCobranca, PlanoInfo } from "@/lib/types";

const LINK_SUPORTE = linkWhatsapp("Olá! Preciso de ajuda com meu plano no PousadaOS");

const RECURSOS_CICLO: Record<CicloCobranca, { titulo: string; label: string }> = {
  MENSAL: { titulo: "Mensal", label: "Mensal" },
  ANUAL: { titulo: "Anual", label: "Anual" },
};

function formatarData(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
}

export default function ConfiguracoesPlanoPage() {
  const [plano, setPlano] = useState<PlanoInfo | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [cicloAlvo, setCicloAlvo] = useState<CicloCobranca | null>(null);
  const [trocando, setTrocando] = useState(false);

  useEffect(() => {
    getPlano()
      .then(setPlano)
      .catch(() => toast.error("Não foi possível carregar o plano da pousada."))
      .finally(() => setCarregando(false));
  }, []);

  async function confirmarTroca() {
    if (!cicloAlvo) return;
    setTrocando(true);
    try {
      const atualizado = await updatePlano(cicloAlvo);
      setPlano(atualizado);
      toast.success("Plano atualizado! Nossa equipe entrará em contato para ajustar a cobrança.");
      setCicloAlvo(null);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível atualizar o plano.");
    } finally {
      setTrocando(false);
    }
  }

  if (carregando) {
    return <p className="text-sm text-muted-foreground">Carregando plano...</p>;
  }

  if (!plano) {
    return <p className="text-sm text-muted-foreground">Não foi possível carregar o plano.</p>;
  }

  const cicloAtivo = plano.cicloCobranca;

  return (
    <div className="flex flex-col gap-3 pb-10">
      <div className="mx-auto grid w-full max-w-3xl gap-4 sm:grid-cols-2">
        {/* Card Mensal */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
          <div className="flex flex-col gap-4 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent px-6 pt-6 pb-7 sm:px-7">
            <div className="flex items-center justify-between gap-3">
              <p className="font-heading text-lg font-medium text-foreground">
                {NOME_PLANO} <span className="text-muted-foreground">— Mensal</span>
              </p>
              {cicloAtivo === "MENSAL" && (
                <Badge className="bg-primary text-primary-foreground">Seu plano atual</Badge>
              )}
            </div>
            <p className="font-heading text-4xl font-medium tracking-tight text-foreground">
              {formatarMoeda(PRECO_MENSAL)}
              <span className="text-base font-normal text-muted-foreground"> /mês</span>
            </p>
            <p className="text-sm text-muted-foreground">Cobrado todo mês, cancele quando quiser.</p>
          </div>

          <DivisoriaPontilhada cor="border-primary/30" />
          <ListaRecursos corCheck="bg-primary/15 text-primary" />

          <div className="mt-auto px-6 pb-6 sm:px-7">
            {cicloAtivo === "ANUAL" && (
              <Button variant="outline" className="w-full" onClick={() => setCicloAlvo("MENSAL")}>
                Mudar para o plano mensal
              </Button>
            )}
          </div>
        </div>

        {/* Card Anual */}
        <div className="relative flex flex-col overflow-hidden rounded-2xl border-2 border-chart-2/40 bg-card shadow-sm">
          <div className="absolute inset-x-0 top-0 h-1 bg-chart-2" />

          <div className="flex flex-col gap-4 bg-gradient-to-br from-chart-2/12 via-chart-2/5 to-transparent px-6 pt-7 pb-7 sm:px-7">
            <div className="flex items-center justify-between gap-3">
              <p className="font-heading text-lg font-medium text-foreground">
                {NOME_PLANO} <span className="text-muted-foreground">— Anual</span>
              </p>
              {cicloAtivo === "ANUAL" ? (
                <Badge className="bg-primary text-primary-foreground">Seu plano atual</Badge>
              ) : (
                <Badge className="gap-1 bg-chart-2/15 text-chart-2">
                  <Sparkles className="size-3" />2 meses grátis
                </Badge>
              )}
            </div>
            <div>
              <p className="font-heading text-4xl font-medium tracking-tight text-foreground">
                {formatarMoedaDetalhada(PRECO_ANUAL_EQUIVALENTE_MENSAL)}
                <span className="text-base font-normal text-muted-foreground"> /mês</span>
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Cobrado {formatarMoedaDetalhada(PRECO_ANUAL_TOTAL)} uma vez por ano
              </p>
            </div>
            <p className="text-sm font-medium text-chart-2">
              Em vez de {formatarMoeda(PRECO_MENSAL * 12)} no mensal — economia de{" "}
              {formatarMoedaDetalhada(ECONOMIA_ANUAL)}
            </p>
          </div>

          <DivisoriaPontilhada cor="border-chart-2/30" />
          <ListaRecursos corCheck="bg-chart-2/15 text-chart-2" />

          <div className="mt-auto px-6 pb-6 sm:px-7">
            {cicloAtivo === "MENSAL" && (
              <Button
                className="w-full bg-chart-2 text-white hover:bg-chart-2/90"
                onClick={() => setCicloAlvo("ANUAL")}
              >
                Mudar para o plano anual
              </Button>
            )}
          </div>
        </div>
      </div>

      <p className="mx-auto max-w-md text-center text-xs text-muted-foreground">
        Em breve teremos planos adicionais para pousadas maiores e redes de hospedagem. Por enquanto, um
        plano simples para todos, em dois ciclos de cobrança.
      </p>

      <div className="mx-auto mt-3 w-full max-w-lg rounded-2xl border border-border/70 bg-card p-6 sm:p-8">
        <p className="font-heading text-lg font-medium text-foreground">Pagamento</p>
        <div className="mt-4 flex flex-col gap-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Plano atual</span>
            <span className="font-medium text-foreground">
              {NOME_PLANO} ({RECURSOS_CICLO[cicloAtivo].label})
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Valor</span>
            <span className="font-medium text-foreground">
              {cicloAtivo === "ANUAL"
                ? `${formatarMoedaDetalhada(plano.valorVigente)}/ano`
                : `${formatarMoeda(plano.valorVigente)}/mês`}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Próxima cobrança</span>
            <span className="font-medium text-foreground">{formatarData(plano.proximaCobranca)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Forma de pagamento</span>
            <span className="font-medium text-foreground">Nenhuma cadastrada</span>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <Button
            variant="outline"
            nativeButton={false}
            render={<a href={LINK_SUPORTE} target="_blank" rel="noopener noreferrer" />}
          >
            Falar com o suporte
          </Button>
        </div>
      </div>

      <Dialog open={cicloAlvo !== null} onOpenChange={(open) => !open && setCicloAlvo(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {cicloAlvo === "ANUAL" ? "Mudar para o plano anual?" : "Mudar para o plano mensal?"}
            </DialogTitle>
            <DialogDescription>
              {cicloAlvo === "ANUAL"
                ? `Você passará a pagar ${formatarMoedaDetalhada(PRECO_ANUAL_TOTAL)} por ano (${formatarMoedaDetalhada(PRECO_ANUAL_EQUIVALENTE_MENSAL)}/mês) em vez de ${formatarMoeda(PRECO_MENSAL)}/mês.`
                : `Você passará a pagar ${formatarMoeda(PRECO_MENSAL)} por mês em vez de ${formatarMoedaDetalhada(PRECO_ANUAL_TOTAL)} por ano.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setCicloAlvo(null)}>
              Cancelar
            </Button>
            <Button onClick={confirmarTroca} disabled={trocando}>
              {trocando ? "Atualizando..." : "Confirmar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
