import Link from "next/link";
import { BellRing } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatarDataDeReferencia, formatarMoedaDetalhada } from "@/lib/mock-data";
import type { PagamentoPendenteHoje } from "@/lib/types";

export function PagamentosPendentesHojeSection({ pendentes }: { pendentes: PagamentoPendenteHoje[] }) {
  return (
    <div className="min-w-0 rounded-2xl border border-border/70 bg-card px-5 py-5">
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-lg bg-status-ocupado text-status-ocupado-foreground">
          <BellRing className="size-4" />
        </span>
        <h3 className="font-heading text-base font-medium text-foreground">Pagamentos pendentes</h3>
        <span className="ml-auto text-sm text-muted-foreground">{pendentes.length}</span>
      </div>

      {pendentes.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Nenhum pagamento pendente. Tudo em dia!</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {pendentes.map((pendente) => (
            <li
              key={pendente.reservaId}
              className="flex flex-col gap-2 rounded-xl bg-muted/60 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">{pendente.hospedeNome}</p>
                <p className="text-xs text-muted-foreground">
                  Prazo {formatarDataDeReferencia(pendente.dataLimite)}
                </p>
              </div>
              <div className="flex items-center justify-between gap-3 sm:shrink-0 sm:justify-end">
                <span className="font-mono text-sm font-medium tabular-nums text-foreground">
                  {formatarMoedaDetalhada(pendente.valorPendente)}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  render={<Link href="/app/financeiro" />}
                  nativeButton={false}
                >
                  Marcar como pago
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
