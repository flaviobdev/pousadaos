"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { ResumoFinanceiroCards } from "@/components/financeiro/resumo-financeiro-cards";
import { PagamentosPendentesSection } from "@/components/financeiro/pagamentos-pendentes-section";
import { SinaisPendentesSection } from "@/components/financeiro/sinais-pendentes-section";
import { ReceitaPeriodoSection } from "@/components/financeiro/receita-periodo-section";
import { calcularPeriodo, type AtalhoPeriodo } from "@/components/financeiro/date-range-filter";
import { getPagamentosPendentes, getRelatorioFinanceiro, getResumoFinanceiro, getSinaisPendentes } from "@/lib/api";
import { useSessionUsuario } from "@/lib/auth";
import type { PagamentoPendente, RelatorioFinanceiro, ResumoFinanceiro, SinalPendente } from "@/lib/types";

export default function FinanceiroPage() {
  const usuarioLogado = useSessionUsuario();
  const router = useRouter();
  const ehAdmin = usuarioLogado?.role === "ADMIN";

  const [resumo, setResumo] = useState<ResumoFinanceiro | null>(null);
  const [pendentes, setPendentes] = useState<PagamentoPendente[]>([]);
  const [sinaisPendentes, setSinaisPendentes] = useState<SinalPendente[]>([]);
  const [relatorio, setRelatorio] = useState<RelatorioFinanceiro | null>(null);
  const [atalho, setAtalho] = useState<AtalhoPeriodo>("este-mes");
  const [carregandoResumo, setCarregandoResumo] = useState(true);
  const [carregandoRelatorio, setCarregandoRelatorio] = useState(true);

  useEffect(() => {
    if (usuarioLogado && !ehAdmin) {
      toast.error("Você não tem permissão para acessar essa área.");
      router.replace("/dashboard");
    }
  }, [usuarioLogado, ehAdmin, router]);

  const carregarResumoEPendentes = useCallback(() => {
    if (!ehAdmin) return;
    Promise.all([getResumoFinanceiro(), getPagamentosPendentes(), getSinaisPendentes()])
      .then(([resumoData, pendentesData, sinaisData]) => {
        setResumo(resumoData);
        setPendentes(pendentesData);
        setSinaisPendentes(sinaisData);
      })
      .catch(() => toast.error("Não foi possível carregar os dados financeiros."))
      .finally(() => setCarregandoResumo(false));
  }, [ehAdmin]);

  useEffect(() => {
    carregarResumoEPendentes();
  }, [carregarResumoEPendentes]);

  useEffect(() => {
    if (!ehAdmin) return;
    const { inicio, fim } = calcularPeriodo(atalho);
    getRelatorioFinanceiro(inicio, fim)
      .then(setRelatorio)
      .catch(() => toast.error("Não foi possível carregar o relatório de receita."))
      .finally(() => setCarregandoRelatorio(false));
  }, [atalho, ehAdmin]);

  function selecionarAtalho(novoAtalho: AtalhoPeriodo) {
    setCarregandoRelatorio(true);
    setAtalho(novoAtalho);
  }

  if (!usuarioLogado || !ehAdmin) {
    return null;
  }

  return (
    <div>
      <PageHeader title="Financeiro" description="Receita, pendências e desempenho da pousada." />

      {carregandoResumo || !resumo ? (
        <p className="text-sm text-muted-foreground">Carregando resumo financeiro...</p>
      ) : (
        <ResumoFinanceiroCards resumo={resumo} quantidadePendentes={pendentes.length} />
      )}

      <div className="mt-4">
        <PagamentosPendentesSection pendentes={pendentes} onAtualizado={carregarResumoEPendentes} />
      </div>

      <div className="mt-4">
        <SinaisPendentesSection pendentes={sinaisPendentes} />
      </div>

      <div className="mt-4">
        <ReceitaPeriodoSection
          relatorio={relatorio}
          carregando={carregandoRelatorio}
          atalho={atalho}
          onSelecionarAtalho={selecionarAtalho}
        />
      </div>
    </div>
  );
}
