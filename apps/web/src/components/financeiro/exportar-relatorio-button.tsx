"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Download, FileSpreadsheet, FileText, Table as TableIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ApiError, exportarRelatorioFinanceiro, type FormatoRelatorio } from "@/lib/api";

const opcoes: { formato: FormatoRelatorio; label: string; Icon: typeof FileText }[] = [
  { formato: "pdf", label: "Baixar em PDF", Icon: FileText },
  { formato: "xlsx", label: "Baixar em Excel", Icon: FileSpreadsheet },
  { formato: "csv", label: "Baixar em CSV", Icon: TableIcon },
];

export function ExportarRelatorioButton({
  inicio,
  fim,
  semDados,
}: {
  inicio: string;
  fim: string;
  semDados: boolean;
}) {
  const [gerando, setGerando] = useState<FormatoRelatorio | null>(null);

  async function exportar(formato: FormatoRelatorio) {
    setGerando(formato);
    try {
      await exportarRelatorioFinanceiro(formato, inicio, fim);
      toast.success("Relatório gerado com sucesso");
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Não foi possível gerar o relatório, tente novamente",
      );
    } finally {
      setGerando(null);
    }
  }

  if (semDados) {
    return (
      <Tooltip>
        <TooltipTrigger render={<span tabIndex={0} className="inline-block" />}>
          <Button variant="outline" size="sm" disabled className="pointer-events-none">
            <Download />
            Exportar relatório
          </Button>
        </TooltipTrigger>
        <TooltipContent>Não há dados nesse período para exportar</TooltipContent>
      </Tooltip>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" size="sm">
            <Download />
            {gerando ? "Gerando arquivo..." : "Exportar relatório"}
          </Button>
        }
        disabled={Boolean(gerando)}
      />
      <DropdownMenuContent align="end">
        {opcoes.map((opcao) => (
          <DropdownMenuItem
            key={opcao.formato}
            disabled={Boolean(gerando)}
            onClick={() => exportar(opcao.formato)}
          >
            <opcao.Icon />
            {opcao.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
