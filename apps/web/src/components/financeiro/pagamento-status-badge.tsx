import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { StatusPagamentoFinanceiro } from "@/lib/types";

const rotulo: Record<StatusPagamentoFinanceiro, string> = {
  PAGO: "Pago",
  PAGO_PARCIAL: "Pago parcial",
  PENDENTE: "Pendente",
};

export function PagamentoStatusBadge({ status }: { status: StatusPagamentoFinanceiro }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent text-xs",
        status === "PAGO" && "bg-status-livre text-status-livre-foreground",
        status === "PAGO_PARCIAL" && "bg-status-limpeza text-status-limpeza-foreground",
        status === "PENDENTE" && "bg-status-ocupado text-status-ocupado-foreground",
      )}
    >
      {rotulo[status]}
    </Badge>
  );
}
