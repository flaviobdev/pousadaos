"use client";

import { useEffect, useState } from "react";
import { BedDouble, CircleCheck, LogIn, LogOut, CirclePlus } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { MovimentoList } from "@/components/dashboard/movimento-list";
import { AlertasSection } from "@/components/dashboard/alertas-section";
import { QuartosParaLimparSection } from "@/components/dashboard/quartos-para-limpar-section";
import { PagamentosPendentesHojeSection } from "@/components/dashboard/pagamentos-pendentes-hoje-section";
import { Button } from "@/components/ui/button";
import { getPainelHoje, getQuartos } from "@/lib/api";
import { useSessionUsuario } from "@/lib/auth";
import { formatarDataLonga, hojeISO } from "@/lib/mock-data";
import { horaAtualSaoPaulo, periodoDoDiaSaoPaulo, SAUDACAO_POR_PERIODO } from "@/lib/theme-time";
import type { PainelHoje, Quarto } from "@/lib/types";

export default function HojePage() {
  const usuarioLogado = useSessionUsuario();

  const [quartos, setQuartos] = useState<Quarto[]>([]);
  const [painel, setPainel] = useState<PainelHoje | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [agora, setAgora] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setAgora(new Date()), 1_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!usuarioLogado) return;

    Promise.all([getQuartos(), getPainelHoje()])
      .then(([quartosData, painelData]) => {
        setQuartos(quartosData);
        setPainel(painelData);
      })
      .catch(() => toast.error("Não foi possível carregar o resumo do dia."))
      .finally(() => setCarregando(false));
  }, [usuarioLogado]);

  const dataExtenso = formatarDataLonga(hojeISO());
  const dataCapitalizada = dataExtenso.charAt(0).toUpperCase() + dataExtenso.slice(1);
  const saudacao = SAUDACAO_POR_PERIODO[periodoDoDiaSaoPaulo(agora)];
  const horaAtual = horaAtualSaoPaulo(agora);

  const totalQuartos = quartos.length;

  function removerQuartoLimpo(quartoId: string) {
    setPainel((atual) =>
      atual ? { ...atual, quartosParaLimpar: atual.quartosParaLimpar.filter((q) => q.quartoId !== quartoId) } : atual,
    );
  }

  function recarregarPainel() {
    getPainelHoje()
      .then(setPainel)
      .catch(() => toast.error("Não foi possível atualizar o painel do dia."));
  }

  const telaOperacionalVazia = Boolean(
    painel &&
      painel.entradasHoje.length === 0 &&
      painel.saidasHoje.length === 0 &&
      painel.quartosParaLimpar.length === 0 &&
      painel.pagamentosPendentes.length === 0 &&
      painel.reservasComConflito.length === 0 &&
      painel.hospedesEmAtrasoCheckout.length === 0,
  );

  return (
    <div>
      <PageHeader
        title={`${saudacao} Aqui está os afazeres para hoje!`}
        description={`${dataCapitalizada} · ${horaAtual}`}
        action={
          <Button render={<Link href="/app/reservas/nova" />} nativeButton={false}>
            <CirclePlus />
            Nova reserva
          </Button>
        }
      />

      {carregando || !painel ? (
        <p className="text-sm text-muted-foreground">Carregando painel do dia...</p>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              icon={BedDouble}
              label="Quartos disponíveis hoje"
              value={String(painel.quartosDisponiveisHoje)}
              hint={`de ${totalQuartos} quartos no total`}
              tone="primary"
            />
            <StatCard
              icon={LogIn}
              label="Entradas hoje"
              value={String(painel.entradasHoje.length)}
              hint="Hóspedes chegando hoje"
              tone="success"
            />
            <StatCard
              icon={LogOut}
              label="Saídas hoje"
              value={String(painel.saidasHoje.length)}
              hint="Hóspedes de saída hoje"
              tone="pending"
            />
          </div>

          {telaOperacionalVazia ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border/70 px-6 py-14 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-status-livre text-status-livre-foreground">
                <CircleCheck className="size-6" />
              </span>
              <p className="text-sm font-medium text-foreground">Tudo certo por aqui!</p>
              <p className="text-sm text-muted-foreground">Nenhuma pendência para hoje.</p>
            </div>
          ) : (
            <>
              <AlertasSection
                reservasComConflito={painel.reservasComConflito}
                hospedesEmAtrasoCheckout={painel.hospedesEmAtrasoCheckout}
              />

              <div className="grid gap-4 lg:grid-cols-2">
                <MovimentoList tipo="entrada" itens={painel.entradasHoje} />
                <MovimentoList tipo="saida" itens={painel.saidasHoje} />
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <QuartosParaLimparSection quartos={painel.quartosParaLimpar} onLimpo={removerQuartoLimpo} />
                <PagamentosPendentesHojeSection
                  pendentes={painel.pagamentosPendentes}
                  quartos={quartos}
                  onAtualizado={recarregarPainel}
                />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
