"use client";

import { useEffect, useState } from "react";
import { BedDouble, Wallet, BellRing, CirclePlus } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { MovimentoList } from "@/components/dashboard/movimento-list";
import { OccupancyChart } from "@/components/dashboard/occupancy-chart";
import { Button } from "@/components/ui/button";
import { getPagamentosPendentes, getQuartos, getReservas, getResumoFinanceiro } from "@/lib/api";
import { useSessionUsuario } from "@/lib/auth";
import { calcularOcupacaoUltimosDias, formatarDataLonga, formatarMoeda, hojeISO } from "@/lib/mock-data";
import { horaAtualSaoPaulo, periodoDoDiaSaoPaulo, SAUDACAO_POR_PERIODO } from "@/lib/theme-time";
import type { PagamentoPendente, Quarto, Reserva, ResumoFinanceiro } from "@/lib/types";

export default function DashboardPage() {
  const usuarioLogado = useSessionUsuario();
  const ehAdmin = usuarioLogado?.role === "ADMIN";

  const [quartos, setQuartos] = useState<Quarto[]>([]);
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [resumoFinanceiro, setResumoFinanceiro] = useState<ResumoFinanceiro | null>(null);
  const [pendentes, setPendentes] = useState<PagamentoPendente[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [agora, setAgora] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setAgora(new Date()), 1_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!usuarioLogado) return;

    // Receita/pagamentos pendentes são dados do módulo Financeiro, que é exclusivo de ADMIN no
    // backend — buscar só quando for admin evita que um 403 ali derrube quartos/reservas também.
    const dadosFinanceiros: Promise<[ResumoFinanceiro | null, PagamentoPendente[]]> = ehAdmin
      ? Promise.all([getResumoFinanceiro(), getPagamentosPendentes()])
      : Promise.resolve([null, []]);

    Promise.all([getQuartos(), getReservas(), dadosFinanceiros])
      .then(([quartosData, reservasResponse, [resumoData, pendentesData]]) => {
        setQuartos(quartosData);
        setReservas(reservasResponse.data);
        setResumoFinanceiro(resumoData);
        setPendentes(pendentesData);
      })
      .catch(() => toast.error("Não foi possível carregar o resumo do dia."))
      .finally(() => setCarregando(false));
  }, [usuarioLogado, ehAdmin]);

  const dataExtenso = formatarDataLonga(hojeISO());
  const dataCapitalizada = dataExtenso.charAt(0).toUpperCase() + dataExtenso.slice(1);
  const saudacao = SAUDACAO_POR_PERIODO[periodoDoDiaSaoPaulo(agora)];
  const horaAtual = horaAtualSaoPaulo(agora);

  const totalQuartos = quartos.length;
  const ocupados = quartos.filter((q) => q.status === "ocupado").length;
  const taxaOcupacao = totalQuartos > 0 ? Math.round((ocupados / totalQuartos) * 100) : 0;

  const hojeStr = hojeISO();
  const entradasHoje = reservas.filter((r) => r.checkIn === hojeStr && r.status !== "cancelada");
  const saidasHoje = reservas.filter((r) => r.checkOut === hojeStr && r.status !== "cancelada");

  return (
    <div>
      <PageHeader
        title={`${saudacao} Aqui está o resumo de hoje`}
        description={`${dataCapitalizada} · ${horaAtual}`}
        action={
          <Button render={<Link href="/reservas/nova" />} nativeButton={false}>
            <CirclePlus />
            Nova reserva
          </Button>
        }
      />

      {carregando ? (
        <p className="text-sm text-muted-foreground">Carregando resumo...</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              icon={BedDouble}
              label="Ocupação hoje"
              value={`${taxaOcupacao}%`}
              hint={`${ocupados} de ${totalQuartos} quartos ocupados`}
              tone="primary"
            />
            {ehAdmin && (
              <>
                <StatCard
                  icon={Wallet}
                  label="Receita do mês"
                  value={formatarMoeda(resumoFinanceiro?.receitaTotal ?? 0)}
                  hint="Reservas pagas neste mês"
                  tone="warm"
                />
                <StatCard
                  icon={BellRing}
                  label="Pagamentos pendentes"
                  value={String(pendentes.length)}
                  hint="Reservas aguardando pagamento total"
                />
              </>
            )}
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <MovimentoList tipo="entrada" reservas={entradasHoje} quartos={quartos} />
            <MovimentoList tipo="saida" reservas={saidasHoje} quartos={quartos} />
          </div>

          <div className="mt-4">
            <OccupancyChart dados={calcularOcupacaoUltimosDias(reservas, totalQuartos)} />
          </div>
        </>
      )}
    </div>
  );
}
