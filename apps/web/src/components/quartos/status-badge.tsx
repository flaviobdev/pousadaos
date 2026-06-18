import { CircleCheck, User, Sparkles, Wrench } from "lucide-react";
import type { StatusQuarto } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const statusInfo: Record<
  StatusQuarto,
  { label: string; icon: typeof CircleCheck; bg: string; fg: string }
> = {
  livre: {
    label: "Livre",
    icon: CircleCheck,
    bg: "bg-status-livre",
    fg: "text-status-livre-foreground",
  },
  ocupado: {
    label: "Ocupado",
    icon: User,
    bg: "bg-status-ocupado",
    fg: "text-status-ocupado-foreground",
  },
  limpeza: {
    label: "Limpeza",
    icon: Sparkles,
    bg: "bg-status-limpeza",
    fg: "text-status-limpeza-foreground",
  },
  manutencao: {
    label: "Manutenção",
    icon: Wrench,
    bg: "bg-status-manutencao",
    fg: "text-status-manutencao-foreground",
  },
};

export function StatusBadge({ status, className }: { status: StatusQuarto; className?: string }) {
  const info = statusInfo[status];
  const Icon = info.icon;
  return (
    <Badge
      variant="outline"
      className={cn("gap-1 border-transparent font-medium", info.bg, info.fg, className)}
    >
      <Icon className="size-3.5" />
      {info.label}
    </Badge>
  );
}
