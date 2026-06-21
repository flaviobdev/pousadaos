import { Check } from "lucide-react";
import { RECURSOS_PLANO } from "@/lib/pricing";

// Peças visuais compartilhadas entre Configurações > Plano (gestão da assinatura) e a seção de
// preço da landing page — garante que as duas telas mostrem o plano com a mesma cara.
export function ListaRecursos({ corCheck }: { corCheck: string }) {
  return (
    <ul className="flex flex-col gap-2.5 px-6 py-6 sm:px-7">
      {RECURSOS_PLANO.map((recurso) => (
        <li key={recurso} className="flex items-start gap-2.5 text-sm text-foreground/80">
          <span
            className={`mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full ${corCheck}`}
          >
            <Check className="size-3" />
          </span>
          {recurso}
        </li>
      ))}
    </ul>
  );
}

export function DivisoriaPontilhada({ cor }: { cor: string }) {
  return (
    <div
      className={`border-t border-dashed ${cor}`}
      style={{
        maskImage:
          "radial-gradient(circle 7px at 0 0, transparent 98%, black 100%), radial-gradient(circle 7px at 100% 0, transparent 98%, black 100%)",
      }}
    />
  );
}
