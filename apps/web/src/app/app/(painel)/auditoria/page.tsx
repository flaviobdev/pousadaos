"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { History } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Pagination } from "@/components/ui/pagination";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { RoleBadge } from "@/components/usuarios/usuario-badges";
import { AuditoriaIcone } from "@/components/auditoria/auditoria-icone";
import { PeriodoFiltro, type AtalhoPeriodoAuditoria } from "@/components/auditoria/periodo-filtro";
import { getAuditoria, getUsuarios } from "@/lib/api";
import { useSessionUsuario } from "@/lib/auth";
import {
  addDias,
  formatarDataHoraCompleta,
  formatarTempoRelativo,
  hojeISO,
  paraISO,
} from "@/lib/mock-data";
import type { CategoriaAcaoAuditoria, LogAuditoria, Usuario } from "@/lib/types";

const LIMITE_POR_PAGINA = 15;

const CATEGORIAS: { value: CategoriaAcaoAuditoria; label: string }[] = [
  { value: "pagamento", label: "Pagamentos" },
  { value: "reserva", label: "Reservas" },
  { value: "quarto", label: "Quartos" },
  { value: "usuario", label: "Usuários" },
  { value: "bloqueio_externo", label: "Bloqueios externos" },
];

function calcularPeriodo(atalho: AtalhoPeriodoAuditoria): { inicio: string; fim: string } {
  const hoje = hojeISO();
  if (atalho === "7-dias") return { inicio: paraISO(addDias(new Date(), -6)), fim: hoje };
  if (atalho === "30-dias") return { inicio: paraISO(addDias(new Date(), -29)), fim: hoje };
  return { inicio: hoje, fim: hoje };
}

export default function AuditoriaPage() {
  const usuarioLogado = useSessionUsuario();
  const router = useRouter();
  const ehAdmin = usuarioLogado?.role === "ADMIN";

  const [logs, setLogs] = useState<LogAuditoria[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [carregando, setCarregando] = useState(true);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);

  const [filtroUsuarioId, setFiltroUsuarioId] = useState("todos");
  const [filtroCategoria, setFiltroCategoria] = useState<CategoriaAcaoAuditoria | "todas">("todas");
  const [atalhoPeriodo, setAtalhoPeriodo] = useState<AtalhoPeriodoAuditoria>("30-dias");
  const [dataInicioCustom, setDataInicioCustom] = useState(hojeISO());
  const [dataFimCustom, setDataFimCustom] = useState(hojeISO());

  useEffect(() => {
    if (usuarioLogado && !ehAdmin) {
      toast.error("Você não tem permissão para acessar essa área.");
      router.replace("/app/hoje");
    }
  }, [usuarioLogado, ehAdmin, router]);

  useEffect(() => {
    if (!ehAdmin) return;
    getUsuarios({ limit: 100 })
      .then((resposta) => setUsuarios(resposta.data))
      .catch(() => toast.error("Não foi possível carregar a lista de funcionários."));
  }, [ehAdmin]);

  const periodo =
    atalhoPeriodo === "personalizado" ? { inicio: dataInicioCustom, fim: dataFimCustom } : calcularPeriodo(atalhoPeriodo);

  const carregarLogs = useCallback(() => {
    return getAuditoria({
      limit: LIMITE_POR_PAGINA,
      offset: (pagina - 1) * LIMITE_POR_PAGINA,
      usuarioId: filtroUsuarioId === "todos" ? undefined : filtroUsuarioId,
      categoria: filtroCategoria === "todas" ? undefined : filtroCategoria,
      dataInicio: periodo?.inicio,
      dataFim: periodo?.fim,
    })
      .then((resposta) => {
        setLogs(resposta.data);
        setTotal(resposta.total);
      })
      .catch(() => toast.error("Não foi possível carregar o histórico de atividade."))
      .finally(() => setCarregando(false));
  }, [pagina, filtroUsuarioId, filtroCategoria, periodo?.inicio, periodo?.fim]);

  useEffect(() => {
    if (!ehAdmin) return;
    carregarLogs();
  }, [ehAdmin, carregarLogs]);

  if (!usuarioLogado || !ehAdmin) {
    return null;
  }

  function comReset<T>(setter: (valor: T) => void) {
    return (valor: T) => {
      setter(valor);
      setPagina(1);
    };
  }

  function comResetSelect<T extends string>(setter: (valor: T) => void, valorPadrao: T) {
    return (valor: string | null) => {
      setter((valor as T) ?? valorPadrao);
      setPagina(1);
    };
  }

  return (
    <div>
      <PageHeader title="Atividade" description="Histórico de ações realizadas pelos usuários da pousada." />

      <div className="mb-4 flex flex-col gap-4 rounded-2xl border border-border/70 bg-card px-5 py-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="auditoria-funcionario">Funcionário</Label>
            <Select value={filtroUsuarioId} onValueChange={comResetSelect(setFiltroUsuarioId, "todos")}>
              <SelectTrigger id="auditoria-funcionario" className="w-[220px]">
                <SelectValue>
                  {() => (filtroUsuarioId === "todos" ? "Todos" : usuarios.find((u) => u.id === filtroUsuarioId)?.nome ?? "Todos")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                {usuarios.map((usuario) => (
                  <SelectItem key={usuario.id} value={usuario.id}>
                    {usuario.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="auditoria-categoria">Tipo de ação</Label>
            <Select value={filtroCategoria} onValueChange={comResetSelect(setFiltroCategoria, "todas")}>
              <SelectTrigger id="auditoria-categoria" className="w-[220px]">
                <SelectValue>
                  {() => CATEGORIAS.find((c) => c.value === filtroCategoria)?.label ?? "Todos"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todos</SelectItem>
                {CATEGORIAS.map((categoria) => (
                  <SelectItem key={categoria.value} value={categoria.value}>
                    {categoria.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <PeriodoFiltro
          atalho={atalhoPeriodo}
          onSelecionarAtalho={comReset(setAtalhoPeriodo)}
          dataInicio={dataInicioCustom}
          dataFim={dataFimCustom}
          onAlterarDataInicio={comReset(setDataInicioCustom)}
          onAlterarDataFim={comReset(setDataFimCustom)}
        />
      </div>

      {carregando ? (
        <p className="text-sm text-muted-foreground">Carregando atividade...</p>
      ) : logs.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border/70 px-6 py-14 text-center">
          <History className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Nenhuma atividade registrada ainda.</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-border/70 bg-card">
          <ul className="flex flex-col divide-y divide-border/70">
            {logs.map((log) => (
              <li key={log.id} className="flex items-start gap-3 px-5 py-4">
                <AuditoriaIcone acao={log.acao} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-foreground">{log.usuarioNome}</span>
                    <RoleBadge role={log.usuarioRole} />
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">{log.descricao}</p>
                </div>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <span className="shrink-0 text-xs whitespace-nowrap text-muted-foreground">
                        {formatarTempoRelativo(log.createdAt)}
                      </span>
                    }
                  />
                  <TooltipContent>{formatarDataHoraCompleta(log.createdAt)}</TooltipContent>
                </Tooltip>
              </li>
            ))}
          </ul>
          <Pagination page={pagina} total={total} limit={LIMITE_POR_PAGINA} onPageChange={setPagina} />
        </div>
      )}
    </div>
  );
}
