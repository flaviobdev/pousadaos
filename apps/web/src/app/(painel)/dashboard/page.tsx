import { BedDouble, Wallet, BellRing, CirclePlus } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { MovimentoList } from "@/components/dashboard/movimento-list";
import { OccupancyChart } from "@/components/dashboard/occupancy-chart";
import { Button } from "@/components/ui/button";
import { formatarMoeda, formatarDataLonga, getResumoDashboard, hojeISO } from "@/lib/mock-data";

export default function DashboardPage() {
  const resumo = getResumoDashboard();
  const dataExtenso = formatarDataLonga(hojeISO());
  const dataCapitalizada = dataExtenso.charAt(0).toUpperCase() + dataExtenso.slice(1);

  return (
    <div>
      <PageHeader
        title="Bom dia! Aqui está o resumo de hoje"
        description={dataCapitalizada}
        action={
          <Button render={<Link href="/reservas/nova" />} nativeButton={false}>
            <CirclePlus />
            Nova reserva
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          icon={BedDouble}
          label="Ocupação hoje"
          value={`${resumo.taxaOcupacao}%`}
          hint={`${resumo.ocupados} de ${resumo.totalQuartos} quartos ocupados`}
          tone="primary"
        />
        <StatCard
          icon={Wallet}
          label="Receita do mês"
          value={formatarMoeda(resumo.receitaMes)}
          hint="Reservas com check-in neste mês"
          tone="warm"
        />
        <StatCard
          icon={BellRing}
          label="Pagamentos pendentes"
          value={String(resumo.pendentes)}
          hint="Reservas aguardando pagamento total"
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <MovimentoList tipo="entrada" reservas={resumo.entradasHoje} />
        <MovimentoList tipo="saida" reservas={resumo.saidasHoje} />
      </div>

      <div className="mt-4">
        <OccupancyChart />
      </div>
    </div>
  );
}
