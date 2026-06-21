import { AlarmClockOff, TriangleAlert } from "lucide-react";
import { origemInfo } from "@/components/bloqueios/origem-info";
import type { HospedeEmAtrasoCheckout, ReservaComConflito } from "@/lib/types";

export function AlertasSection({
  reservasComConflito,
  hospedesEmAtrasoCheckout,
}: {
  reservasComConflito: ReservaComConflito[];
  hospedesEmAtrasoCheckout: HospedeEmAtrasoCheckout[];
}) {
  if (reservasComConflito.length === 0 && hospedesEmAtrasoCheckout.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-4">
      {reservasComConflito.length > 0 && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-5 py-5">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-amber-500/20 text-amber-700 dark:text-amber-400">
              <TriangleAlert className="size-4" />
            </span>
            <h3 className="font-heading text-base font-medium text-amber-900 dark:text-amber-200">
              Reservas com possível conflito
            </h3>
            <span className="ml-auto text-sm text-amber-700 dark:text-amber-400">{reservasComConflito.length}</span>
          </div>
          <ul className="mt-4 flex flex-col gap-3">
            {reservasComConflito.map((item) => (
              <li key={item.reservaId} className="rounded-xl bg-amber-500/20 px-3.5 py-3">
                <p className="truncate text-sm font-medium text-amber-900 dark:text-amber-200">{item.hospedeNome}</p>
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  {item.quartoNome} · bloqueado por {origemInfo[item.origemConflito].label}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {hospedesEmAtrasoCheckout.length > 0 && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-5 py-5">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-amber-500/20 text-amber-700 dark:text-amber-400">
              <AlarmClockOff className="size-4" />
            </span>
            <h3 className="font-heading text-base font-medium text-amber-900 dark:text-amber-200">
              Hóspedes em atraso no checkout
            </h3>
            <span className="ml-auto text-sm text-amber-700 dark:text-amber-400">
              {hospedesEmAtrasoCheckout.length}
            </span>
          </div>
          <ul className="mt-4 flex flex-col gap-3">
            {hospedesEmAtrasoCheckout.map((item) => (
              <li key={item.reservaId} className="rounded-xl bg-amber-500/20 px-3.5 py-3">
                <p className="truncate text-sm font-medium text-amber-900 dark:text-amber-200">{item.hospedeNome}</p>
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  {item.quartoNome} · checkout previsto às {item.horarioCheckoutPrevisto}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
