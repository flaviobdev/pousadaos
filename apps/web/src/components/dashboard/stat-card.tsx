import type { LucideIcon } from "lucide-react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  trend,
  tone = "default",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: string;
  /** Variação percentual vs. período anterior. Renderiza uma seta + texto, sem badge. */
  trend?: number;
  tone?: "default" | "primary" | "warm" | "success" | "pending";
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-border/70 bg-card px-5 py-5 shadow-[0_1px_2px_oklch(0.255_0.029_50/0.04)]">
      <div className="flex min-w-0 items-center gap-2.5 text-muted-foreground">
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-lg",
            tone === "primary" && "bg-accent text-accent-foreground",
            tone === "warm" && "bg-secondary text-secondary-foreground",
            tone === "success" && "bg-status-livre text-status-livre-foreground",
            tone === "pending" && "bg-status-ocupado text-status-ocupado-foreground",
            tone === "default" && "bg-muted text-muted-foreground",
          )}
        >
          <Icon className="size-4" />
        </span>
        <span className="truncate text-sm font-medium">{label}</span>
      </div>
      <p className="mt-3 font-heading text-3xl font-semibold tracking-tight text-foreground">
        {value}
      </p>
      {trend !== undefined && (
        <p
          className={cn(
            "mt-1 flex items-center gap-1 text-sm font-medium",
            trend >= 0 ? "text-status-livre-foreground" : "text-destructive",
          )}
        >
          {trend >= 0 ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
          {Math.abs(trend).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}% vs. mês passado
        </p>
      )}
      {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}
