import { Snowflake, Sun } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { TipoTemporada } from "@/lib/types";

export const tipoTemporadaInfo: Record<TipoTemporada, { label: string; icon: typeof Sun; bg: string; fg: string }> = {
  ALTA: {
    label: "Alta",
    icon: Sun,
    bg: "bg-secondary",
    fg: "text-secondary-foreground",
  },
  BAIXA: {
    label: "Baixa",
    icon: Snowflake,
    bg: "bg-muted",
    fg: "text-muted-foreground",
  },
};

export function TemporadaTipoBadge({ tipo, className }: { tipo: TipoTemporada; className?: string }) {
  const info = tipoTemporadaInfo[tipo];
  const Icon = info.icon;
  return (
    <Badge variant="outline" className={cn("gap-1 border-transparent font-medium", info.bg, info.fg, className)}>
      <Icon className="size-3.5" />
      {info.label}
    </Badge>
  );
}
