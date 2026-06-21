"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export type AtalhoPeriodoAuditoria = "hoje" | "7-dias" | "30-dias" | "personalizado";

const atalhos: { id: AtalhoPeriodoAuditoria; label: string }[] = [
  { id: "hoje", label: "Hoje" },
  { id: "7-dias", label: "Últimos 7 dias" },
  { id: "30-dias", label: "Últimos 30 dias" },
  { id: "personalizado", label: "Personalizado" },
];

export function PeriodoFiltro({
  atalho,
  onSelecionarAtalho,
  dataInicio,
  dataFim,
  onAlterarDataInicio,
  onAlterarDataFim,
}: {
  atalho: AtalhoPeriodoAuditoria;
  onSelecionarAtalho: (atalho: AtalhoPeriodoAuditoria) => void;
  dataInicio: string;
  dataFim: string;
  onAlterarDataInicio: (data: string) => void;
  onAlterarDataFim: (data: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex w-full items-center gap-1 overflow-x-auto rounded-lg bg-muted p-[3px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:w-fit">
        {atalhos.map((opcao) => (
          <button
            key={opcao.id}
            type="button"
            onClick={() => onSelecionarAtalho(opcao.id)}
            className={cn(
              "shrink-0 rounded-md px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-all",
              atalho === opcao.id ? "bg-background text-foreground shadow-sm" : "text-foreground/60 hover:text-foreground",
            )}
          >
            {opcao.label}
          </button>
        ))}
      </div>

      {atalho === "personalizado" && (
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="auditoria-data-inicio">De</Label>
            <Input
              id="auditoria-data-inicio"
              type="date"
              value={dataInicio}
              onChange={(e) => onAlterarDataInicio(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="auditoria-data-fim">Até</Label>
            <Input
              id="auditoria-data-fim"
              type="date"
              value={dataFim}
              onChange={(e) => onAlterarDataFim(e.target.value)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
