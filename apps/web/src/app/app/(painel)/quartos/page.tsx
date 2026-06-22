"use client";

import { useEffect, useState } from "react";
import { CirclePlus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { QuartoCard } from "@/components/quartos/quarto-card";
import { QuartoFormDialog } from "@/components/quartos/quarto-form-dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { statusInfo } from "@/components/quartos/status-badge";
import { ApiError, deleteQuarto, getBloqueiosExternos, getQuartos, getReservas, updateQuarto } from "@/lib/api";
import { useSessionUsuario } from "@/lib/auth";
import { addDias, dataDeHoje, encontrarReservaAtual, formatarDataCurta, hojeISO, paraISO } from "@/lib/mock-data";
import type { BloqueioExterno, Quarto, Reserva, StatusQuarto } from "@/lib/types";

const LIMITE_QUARTOS_PLANO = 12;

const filtros: { value: StatusQuarto | "todos"; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "livre", label: "Livres" },
  { value: "ocupado", label: "Ocupados" },
  { value: "limpeza", label: "Limpeza" },
  { value: "manutencao", label: "Manutenção" },
];

export default function QuartosPage() {
  const usuario = useSessionUsuario();
  const podeGerenciar = usuario?.role === "ADMIN";
  const podeAlterarStatus = usuario?.role === "ADMIN" || usuario?.role === "RECEPCIONISTA";

  const [quartos, setQuartos] = useState<Quarto[]>([]);
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [bloqueiosAtivos, setBloqueiosAtivos] = useState<BloqueioExterno[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [filtro, setFiltro] = useState<StatusQuarto | "todos">("todos");

  const [dialogAberto, setDialogAberto] = useState(false);
  const [quartoEmEdicao, setQuartoEmEdicao] = useState<Quarto | undefined>(undefined);
  const [quartoParaExcluir, setQuartoParaExcluir] = useState<Quarto | undefined>(undefined);
  const [excluindo, setExcluindo] = useState(false);
  const [alterandoStatusId, setAlterandoStatusId] = useState<string | undefined>(undefined);
  const [alteracaoPendente, setAlteracaoPendente] = useState<
    { quarto: Quarto; novoStatus: StatusQuarto; reserva: Reserva } | undefined
  >(undefined);

  useEffect(() => {
    Promise.all([
      getQuartos(),
      getReservas(),
      getBloqueiosExternos({ dataInicio: hojeISO(), dataFim: paraISO(addDias(dataDeHoje(), 1)) }),
    ])
      .then(([quartosData, reservasResponse, bloqueiosData]) => {
        setQuartos(quartosData);
        setReservas(reservasResponse.data);
        setBloqueiosAtivos(bloqueiosData);
      })
      .catch(() => toast.error("Não foi possível carregar os quartos."))
      .finally(() => setCarregando(false));
  }, []);

  const lista = filtro === "todos" ? quartos : quartos.filter((q) => q.status === filtro);
  const noLimite = quartos.length >= LIMITE_QUARTOS_PLANO;

  function abrirCriacao() {
    setQuartoEmEdicao(undefined);
    setDialogAberto(true);
  }

  function abrirEdicao(quarto: Quarto) {
    setQuartoEmEdicao(quarto);
    setDialogAberto(true);
  }

  function handleSalvo(quarto: Quarto) {
    setQuartos((atual) => {
      const existe = atual.some((q) => q.id === quarto.id);
      return existe ? atual.map((q) => (q.id === quarto.id ? quarto : q)) : [...atual, quarto];
    });
  }

  async function confirmarExclusao() {
    if (!quartoParaExcluir) return;
    setExcluindo(true);
    try {
      await deleteQuarto(quartoParaExcluir.id);
      setQuartos((atual) => atual.filter((q) => q.id !== quartoParaExcluir.id));
      toast.success("Quarto excluído com sucesso!");
      setQuartoParaExcluir(undefined);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível excluir o quarto.");
    } finally {
      setExcluindo(false);
    }
  }

  async function alterarStatus(quarto: Quarto, novoStatus: StatusQuarto) {
    setAlterandoStatusId(quarto.id);
    try {
      const atualizado = await updateQuarto(quarto.id, { status: novoStatus });
      setQuartos((atual) => atual.map((q) => (q.id === quarto.id ? atualizado : q)));
      toast.success("Status do quarto atualizado.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível atualizar o quarto.");
    } finally {
      setAlterandoStatusId(undefined);
    }
  }

  function solicitarAlteracaoStatus(quarto: Quarto, novoStatus: StatusQuarto) {
    const reserva = encontrarReservaAtual(reservas, quarto.id);
    if (reserva && novoStatus !== "ocupado") {
      setAlteracaoPendente({ quarto, novoStatus, reserva });
      return;
    }
    alterarStatus(quarto, novoStatus);
  }

  async function confirmarAlteracaoPendente() {
    if (!alteracaoPendente) return;
    await alterarStatus(alteracaoPendente.quarto, alteracaoPendente.novoStatus);
    setAlteracaoPendente(undefined);
  }

  return (
    <div>
      <PageHeader
        title="Quartos"
        description={`${quartos.length} de ${LIMITE_QUARTOS_PLANO} quartos usados`}
        action={
          podeGerenciar && (
            <Tooltip>
              <TooltipTrigger render={<span className="inline-flex" />}>
                <Button onClick={abrirCriacao} disabled={noLimite}>
                  <CirclePlus />
                  Novo quarto
                </Button>
              </TooltipTrigger>
              {noLimite && (
                <TooltipContent>
                  Seu plano permite até {LIMITE_QUARTOS_PLANO} quartos. Fale com o suporte se precisar de mais.
                </TooltipContent>
              )}
            </Tooltip>
          )
        }
      />

      <Tabs
        value={filtro}
        onValueChange={(v) => setFiltro(v as StatusQuarto | "todos")}
        className="mb-5"
      >
        <TabsList className="h-auto flex-wrap justify-start gap-1 bg-transparent p-0">
          {filtros.map((f) => (
            <TabsTrigger
              key={f.value}
              value={f.value}
              className="flex-none rounded-full border border-border/70 bg-card px-3.5 py-1.5 data-active:border-transparent data-active:bg-primary data-active:text-primary-foreground"
            >
              {f.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {carregando ? (
        <p className="text-sm text-muted-foreground">Carregando quartos...</p>
      ) : lista.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhum quarto encontrado para este filtro.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {lista.map((quarto) => (
            <QuartoCard
              key={quarto.id}
              quarto={quarto}
              reservaAtual={encontrarReservaAtual(reservas, quarto.id)}
              bloqueioAtivo={bloqueiosAtivos.find((b) => b.quartoId === quarto.id)}
              podeGerenciar={podeGerenciar}
              podeAlterarStatus={podeAlterarStatus}
              onEditar={abrirEdicao}
              onExcluir={setQuartoParaExcluir}
              onAlterarStatus={solicitarAlteracaoStatus}
              atualizandoStatus={alterandoStatusId === quarto.id}
            />
          ))}
        </div>
      )}

      {podeGerenciar && usuario && (
        <QuartoFormDialog
          open={dialogAberto}
          onOpenChange={setDialogAberto}
          quarto={quartoEmEdicao}
          pousadaId={usuario.pousadaId}
          onSalvo={handleSalvo}
        />
      )}

      <Dialog
        open={Boolean(quartoParaExcluir)}
        onOpenChange={(open) => !open && setQuartoParaExcluir(undefined)}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Excluir quarto?</DialogTitle>
            <DialogDescription>
              {quartoParaExcluir &&
                `"${quartoParaExcluir.nome}" será removido e deixará de aparecer na lista de quartos. Essa ação não pode ser desfeita.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setQuartoParaExcluir(undefined)}
            >
              Cancelar
            </Button>
            <Button variant="destructive" onClick={confirmarExclusao} disabled={excluindo}>
              {excluindo ? "Excluindo..." : "Excluir"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(alteracaoPendente)}
        onOpenChange={(open) => !open && setAlteracaoPendente(undefined)}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {alteracaoPendente && `Marcar como ${statusInfo[alteracaoPendente.novoStatus].label.toLowerCase()}?`}
            </DialogTitle>
            <DialogDescription>
              {alteracaoPendente &&
                `${alteracaoPendente.reserva.hospede} está hospedado em "${alteracaoPendente.quarto.nome}" até ${formatarDataCurta(alteracaoPendente.reserva.checkOut)} — mudar o status mesmo assim?`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAlteracaoPendente(undefined)}>
              Cancelar
            </Button>
            <Button
              onClick={confirmarAlteracaoPendente}
              disabled={alterandoStatusId === alteracaoPendente?.quarto.id}
            >
              {alterandoStatusId === alteracaoPendente?.quarto.id ? "Atualizando..." : "Confirmar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
