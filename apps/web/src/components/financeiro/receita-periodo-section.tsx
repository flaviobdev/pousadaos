"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { DateRangeFilter, calcularPeriodo, type AtalhoPeriodo } from "./date-range-filter";
import { ExportarRelatorioButton } from "./exportar-relatorio-button";
import { formatarMoeda, formatarMoedaDetalhada } from "@/lib/mock-data";
import type { CanalReservaFinanceiro, RelatorioFinanceiro } from "@/lib/types";

const chartConfig: ChartConfig = {
  valor: {
    label: "Receita",
    color: "var(--color-chart-1)",
  },
};

const rotuloCanal: Record<CanalReservaFinanceiro, string> = {
  DIRETO: "Direto",
  BOOKING: "Booking",
  AIRBNB: "Airbnb",
  WHATSAPP: "WhatsApp",
  TELEFONE: "Telefone",
  OUTRO: "Outro",
};

export function ReceitaPeriodoSection({
  relatorio,
  carregando,
  atalho,
  onSelecionarAtalho,
}: {
  relatorio: RelatorioFinanceiro | null;
  carregando: boolean;
  atalho: AtalhoPeriodo;
  onSelecionarAtalho: (atalho: AtalhoPeriodo) => void;
}) {
  const receitaPorDia = (relatorio?.receitaPorDia ?? []).map((item) => ({
    ...item,
    diaLabel: new Date(`${item.data}T00:00:00`).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
    }),
  }));
  const receitaPorCanal = relatorio?.receitaPorCanal ?? [];
  const totalCanal = receitaPorCanal.reduce((soma, item) => soma + item.valor, 0);
  const { inicio, fim } = calcularPeriodo(atalho);
  const semDados = !carregando && receitaPorDia.length === 0;

  return (
    <div className="rounded-2xl border border-border/70 bg-card px-5 py-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-heading text-base font-medium text-foreground">Receita por período</h3>
        <div className="flex flex-wrap items-center gap-2.5">
          <DateRangeFilter ativo={atalho} onSelecionar={onSelecionarAtalho} />
          <ExportarRelatorioButton inicio={inicio} fim={fim} semDados={semDados} />
        </div>
      </div>

      {carregando ? (
        <p className="mt-4 text-sm text-muted-foreground">Carregando receita...</p>
      ) : receitaPorDia.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Nenhuma receita registrada nesse período.</p>
      ) : (
        <ChartContainer config={chartConfig} className="mt-4 h-[220px] w-full">
          <BarChart data={receitaPorDia} margin={{ left: -16, right: 8 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis
              dataKey="diaLabel"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              fontSize={12}
              stroke="var(--muted-foreground)"
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={4}
              fontSize={12}
              width={56}
              stroke="var(--muted-foreground)"
              tickFormatter={(valor: number) => formatarMoeda(valor)}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent formatter={(valor) => [formatarMoedaDetalhada(Number(valor)), "Receita"]} />
              }
            />
            <Bar dataKey="valor" fill="var(--color-valor)" radius={[6, 6, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ChartContainer>
      )}

      {receitaPorCanal.length > 0 && (
        <ul className="mt-5 flex flex-col gap-2.5 border-t border-border/70 pt-4">
          {receitaPorCanal.map((item) => {
            const percentual = totalCanal > 0 ? (item.valor / totalCanal) * 100 : 0;
            return (
              <li key={item.canal} className="flex items-center justify-between gap-3 text-sm">
                <span className="truncate text-foreground">{rotuloCanal[item.canal] ?? item.canal}</span>
                <span className="flex shrink-0 items-center gap-3">
                  <span className="font-mono text-sm tabular-nums text-foreground">
                    {formatarMoedaDetalhada(item.valor)}
                  </span>
                  <span className="w-10 text-right text-xs text-muted-foreground">
                    {percentual.toFixed(0)}%
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
