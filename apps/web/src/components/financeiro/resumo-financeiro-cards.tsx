import { BellRing, Receipt, Wallet } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { formatarMoedaDetalhada } from "@/lib/mock-data";
import type { ResumoFinanceiro } from "@/lib/types";

export function ResumoFinanceiroCards({
  resumo,
  quantidadePendentes,
}: {
  resumo: ResumoFinanceiro;
  quantidadePendentes: number;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <StatCard
        icon={Wallet}
        label="Receita do mês"
        value={formatarMoedaDetalhada(resumo.receitaTotal)}
        trend={resumo.comparativoMesAnterior}
        tone="success"
      />
      <StatCard
        icon={BellRing}
        label="Pagamentos pendentes"
        value={formatarMoedaDetalhada(resumo.receitaPendente)}
        hint={`${quantidadePendentes} ${quantidadePendentes === 1 ? "reserva aguardando pagamento" : "reservas aguardando pagamento"}`}
        tone="pending"
      />
      <StatCard
        icon={Receipt}
        label="Ticket médio"
        value={formatarMoedaDetalhada(resumo.ticketMedio)}
        hint={`${resumo.totalReservasMes} ${resumo.totalReservasMes === 1 ? "reserva no mês" : "reservas no mês"}`}
      />
    </div>
  );
}
