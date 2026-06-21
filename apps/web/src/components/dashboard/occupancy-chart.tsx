"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const chartConfig: ChartConfig = {
  taxa: {
    label: "Ocupação",
    color: "var(--color-chart-1)",
  },
};

export function OccupancyChart({ dados }: { dados: { dia: string; taxa: number }[] }) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card px-5 py-5">
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-base font-medium text-foreground">
          Ocupação dos últimos 14 dias
        </h3>
        <span className="text-sm text-muted-foreground">% de quartos ocupados</span>
      </div>
      <ChartContainer config={chartConfig} className="mt-4 h-[220px] w-full">
        <BarChart data={dados} margin={{ left: -16, right: 8 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis
            dataKey="dia"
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
            width={36}
            domain={[0, 100]}
            tickFormatter={(v) => `${v}%`}
            stroke="var(--muted-foreground)"
          />
          <ChartTooltip
            content={<ChartTooltipContent formatter={(value) => [`${value}%`, "Ocupação"]} />}
          />
          <Bar
            dataKey="taxa"
            fill="var(--color-taxa)"
            radius={[6, 6, 0, 0]}
            maxBarSize={28}
            background={{ fill: "var(--muted)", radius: 6 }}
          />
        </BarChart>
      </ChartContainer>
    </div>
  );
}
