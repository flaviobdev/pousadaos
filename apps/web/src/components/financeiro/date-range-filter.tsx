import { addDias, hojeISO, paraISO } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export type AtalhoPeriodo = "este-mes" | "mes-passado" | "ultimos-30-dias";

const atalhos: { id: AtalhoPeriodo; label: string }[] = [
  { id: "este-mes", label: "Este mês" },
  { id: "mes-passado", label: "Mês passado" },
  { id: "ultimos-30-dias", label: "Últimos 30 dias" },
];

export function calcularPeriodo(atalho: AtalhoPeriodo): { inicio: string; fim: string } {
  const hoje = new Date();

  if (atalho === "ultimos-30-dias") {
    return { inicio: paraISO(addDias(hoje, -29)), fim: hojeISO() };
  }

  if (atalho === "mes-passado") {
    const inicioMesPassado = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);
    const fimMesPassado = new Date(hoje.getFullYear(), hoje.getMonth(), 0);
    return { inicio: paraISO(inicioMesPassado), fim: paraISO(fimMesPassado) };
  }

  const inicioMesAtual = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  return { inicio: paraISO(inicioMesAtual), fim: hojeISO() };
}

export function DateRangeFilter({
  ativo,
  onSelecionar,
}: {
  ativo: AtalhoPeriodo;
  onSelecionar: (atalho: AtalhoPeriodo) => void;
}) {
  return (
    <div className="flex w-full items-center gap-1 overflow-x-auto rounded-lg bg-muted p-[3px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:w-fit">
      {atalhos.map((atalho) => (
        <button
          key={atalho.id}
          type="button"
          onClick={() => onSelecionar(atalho.id)}
          className={cn(
            "shrink-0 rounded-md px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-all",
            ativo === atalho.id ? "bg-background text-foreground shadow-sm" : "text-foreground/60 hover:text-foreground",
          )}
        >
          {atalho.label}
        </button>
      ))}
    </div>
  );
}
