import { HandCoins } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatarDataDeReferencia, formatarMoedaDetalhada } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import type { SinalPendente } from "@/lib/types";

export function SinaisPendentesSection({ pendentes }: { pendentes: SinalPendente[] }) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card">
      <div className="flex items-center gap-2.5 px-5 pt-5">
        <span className="flex size-8 items-center justify-center rounded-lg bg-status-limpeza text-status-limpeza-foreground">
          <HandCoins className="size-4" />
        </span>
        <h3 className="font-heading text-base font-medium text-foreground">Sinais pendentes</h3>
        <span className="ml-auto text-sm text-muted-foreground">{pendentes.length}</span>
      </div>

      {pendentes.length === 0 ? (
        <p className="px-5 py-6 text-sm text-muted-foreground">Nenhum sinal pendente.</p>
      ) : (
        <>
          <ul className="flex flex-col gap-3 p-4 md:hidden">
            {pendentes.map((reserva) => (
              <li
                key={reserva.id}
                className={cn(
                  "rounded-xl border-l-[3px] bg-muted/40 px-3.5 py-3",
                  reserva.sinalVencido ? "border-l-destructive" : "border-l-status-limpeza",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-foreground">{reserva.hospedeNome}</p>
                  {reserva.sinalVencido && (
                    <Badge variant="outline" className="border-transparent bg-destructive/10 text-xs text-destructive">
                      Sinal vencido
                    </Badge>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {reserva.prazoSinal ? `Prazo: ${formatarDataDeReferencia(reserva.prazoSinal)}` : "Sem prazo definido"}
                </p>
                <span className="mt-2 block font-mono text-sm font-medium tabular-nums text-foreground">
                  {formatarMoedaDetalhada(reserva.valorSinal)}
                </span>
              </li>
            ))}
          </ul>

          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Hóspede</TableHead>
                  <TableHead>Quarto</TableHead>
                  <TableHead>Valor do sinal</TableHead>
                  <TableHead>Prazo</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendentes.map((reserva) => (
                  <TableRow
                    key={reserva.id}
                    className={cn(
                      "border-l-[3px]",
                      reserva.sinalVencido ? "border-l-destructive" : "border-l-status-limpeza",
                    )}
                  >
                    <TableCell className="font-medium text-foreground">{reserva.hospedeNome}</TableCell>
                    <TableCell className="text-muted-foreground">{reserva.quartoNome}</TableCell>
                    <TableCell className="font-mono tabular-nums text-foreground">
                      {formatarMoedaDetalhada(reserva.valorSinal)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {reserva.prazoSinal ? formatarDataDeReferencia(reserva.prazoSinal) : "—"}
                    </TableCell>
                    <TableCell>
                      {reserva.sinalVencido && (
                        <Badge variant="outline" className="border-transparent bg-destructive/10 text-xs text-destructive">
                          Sinal vencido
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </div>
  );
}
