import { Badge } from "@/components/ui/badge";
import type { PousadaAdminStatus } from "@/lib/api-painel-interno";

export const pousadaStatusInfo: Record<PousadaAdminStatus, { label: string; className: string }> = {
  ATIVA: {
    label: "ativa",
    className: "bg-[var(--pi-status-ativa)] text-[var(--pi-status-ativa-foreground)]",
  },
  SUSPENSA: {
    label: "suspensa",
    className: "bg-[var(--pi-status-suspensa)] text-[var(--pi-status-suspensa-foreground)]",
  },
  CANCELADA: {
    label: "cancelada",
    className: "bg-[var(--pi-status-cancelada)] text-[var(--pi-status-cancelada-foreground)]",
  },
};

export function PousadaStatusBadge({ status }: { status: PousadaAdminStatus }) {
  const info = pousadaStatusInfo[status];
  return (
    <Badge variant="outline" className={`border-transparent font-mono ${info.className}`}>
      {info.label}
    </Badge>
  );
}
