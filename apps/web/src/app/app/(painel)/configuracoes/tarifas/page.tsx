"use client";

import { useEffect, useState } from "react";
import { CalendarRange, CirclePlus, EllipsisVertical, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { TemporadaFormDialog } from "@/components/tarifas/temporada-form-dialog";
import { TemporadaTipoBadge } from "@/components/tarifas/temporada-badge";
import {
  ApiError,
  atualizarTemporada,
  getQuartos,
  getTemporadas,
  removerTemporada,
  updateQuarto,
} from "@/lib/api";
import { formatarDataNumerica } from "@/lib/mock-data";
import type { Quarto, Temporada } from "@/lib/types";

function QuartoPrecoRow({ quarto, onSalvo }: { quarto: Quarto; onSalvo: (quarto: Quarto) => void }) {
  const [baixa, setBaixa] = useState(String(quarto.diaria));
  const [alta, setAlta] = useState(quarto.precoAltaTemporada !== undefined ? String(quarto.precoAltaTemporada) : "");
  const [salvando, setSalvando] = useState(false);

  const alterado = baixa !== String(quarto.diaria) || alta !== (quarto.precoAltaTemporada !== undefined ? String(quarto.precoAltaTemporada) : "");

  async function salvar() {
    const baixaNum = Number(baixa);
    if (!baixaNum || baixaNum < 1) {
      toast.error("Informe um preço de baixa temporada válido.");
      return;
    }
    const altaNum = alta.trim() ? Number(alta) : null;

    setSalvando(true);
    try {
      const atualizado = await updateQuarto(quarto.id, {
        diaria: baixaNum,
        precoAltaTemporada: altaNum,
      });
      onSalvo(atualizado);
      toast.success(`Preços de "${quarto.nome}" atualizados.`);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível salvar os preços.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="grid grid-cols-1 items-end gap-3 border-b border-border/70 px-4 py-3.5 last:border-0 sm:grid-cols-[1fr_auto_auto_auto]">
      <p className="font-medium text-foreground">{quarto.nome}</p>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`baixa-${quarto.id}`} className="text-xs text-muted-foreground">
          Preço baixa temporada
        </Label>
        <Input
          id={`baixa-${quarto.id}`}
          type="number"
          min={1}
          className="w-36"
          value={baixa}
          onChange={(e) => setBaixa(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`alta-${quarto.id}`} className="text-xs text-muted-foreground">
          Preço alta temporada
        </Label>
        <Input
          id={`alta-${quarto.id}`}
          type="number"
          min={1}
          className="w-36"
          placeholder="Mesmo da baixa"
          value={alta}
          onChange={(e) => setAlta(e.target.value)}
        />
      </div>

      <Button type="button" variant="outline" size="sm" disabled={!alterado || salvando} onClick={salvar}>
        {salvando ? "Salvando..." : "Salvar"}
      </Button>
    </div>
  );
}

export default function ConfiguracoesTarifasPage() {
  const [quartos, setQuartos] = useState<Quarto[]>([]);
  const [carregandoQuartos, setCarregandoQuartos] = useState(true);

  const [temporadas, setTemporadas] = useState<Temporada[]>([]);
  const [carregandoTemporadas, setCarregandoTemporadas] = useState(true);
  const [dialogAberto, setDialogAberto] = useState(false);
  const [temporadaEmEdicao, setTemporadaEmEdicao] = useState<Temporada | undefined>(undefined);
  const [temporadaParaExcluir, setTemporadaParaExcluir] = useState<Temporada | undefined>(undefined);
  const [excluindo, setExcluindo] = useState(false);

  useEffect(() => {
    getQuartos()
      .then(setQuartos)
      .catch(() => toast.error("Não foi possível carregar os quartos."))
      .finally(() => setCarregandoQuartos(false));
    getTemporadas()
      .then(setTemporadas)
      .catch(() => toast.error("Não foi possível carregar as temporadas."))
      .finally(() => setCarregandoTemporadas(false));
  }, []);

  function handleQuartoSalvo(atualizado: Quarto) {
    setQuartos((atual) => atual.map((q) => (q.id === atualizado.id ? atualizado : q)));
  }

  function abrirCriacao() {
    setTemporadaEmEdicao(undefined);
    setDialogAberto(true);
  }

  function abrirEdicao(temporada: Temporada) {
    setTemporadaEmEdicao(temporada);
    setDialogAberto(true);
  }

  function handleTemporadaSalva(temporada: Temporada) {
    setTemporadas((atual) => {
      const existe = atual.some((t) => t.id === temporada.id);
      return existe ? atual.map((t) => (t.id === temporada.id ? temporada : t)) : [temporada, ...atual];
    });
  }

  async function alternarAtiva(temporada: Temporada) {
    try {
      const atualizada = await atualizarTemporada(temporada.id, { ativa: !temporada.ativa });
      handleTemporadaSalva(atualizada);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível atualizar a temporada.");
    }
  }

  async function confirmarExclusao() {
    if (!temporadaParaExcluir) return;
    setExcluindo(true);
    try {
      await removerTemporada(temporadaParaExcluir.id);
      setTemporadas((atual) => atual.filter((t) => t.id !== temporadaParaExcluir.id));
      toast.success("Temporada removida.");
      setTemporadaParaExcluir(undefined);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível remover a temporada.");
    } finally {
      setExcluindo(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-2xl border border-border/70 bg-card">
        <div className="px-4 py-4">
          <h2 className="font-heading text-base font-medium text-foreground">Preço dos quartos</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Defina o valor da diária na baixa temporada e, se quiser, um valor diferente para a alta.
          </p>
        </div>
        {carregandoQuartos ? (
          <p className="px-4 pb-4 text-sm text-muted-foreground">Carregando quartos...</p>
        ) : quartos.length === 0 ? (
          <p className="px-4 pb-4 text-sm text-muted-foreground">Nenhum quarto cadastrado ainda.</p>
        ) : (
          quartos.map((quarto) => <QuartoPrecoRow key={quarto.id} quarto={quarto} onSalvo={handleQuartoSalvo} />)
        )}
      </section>

      <section className="rounded-2xl border border-border/70 bg-card">
        <div className="flex items-start justify-between gap-3 px-4 py-4">
          <div>
            <h2 className="font-heading text-base font-medium text-foreground">Períodos de alta temporada</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Datas usadas para calcular automaticamente o valor das reservas.
            </p>
          </div>
          <Button type="button" size="sm" onClick={abrirCriacao}>
            <CirclePlus />
            Nova temporada
          </Button>
        </div>

        {carregandoTemporadas ? (
          <p className="px-4 pb-4 text-sm text-muted-foreground">Carregando temporadas...</p>
        ) : temporadas.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <CalendarRange className="size-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Nenhuma temporada cadastrada. Adicione os períodos de alta temporada para o sistema calcular as
              tarifas automaticamente.
            </p>
          </div>
        ) : (
          <ul>
            {temporadas.map((temporada) => (
              <li
                key={temporada.id}
                className="flex items-center justify-between gap-3 border-t border-border/70 px-4 py-3.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <TemporadaTipoBadge tipo={temporada.tipo} />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{temporada.nome}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatarDataNumerica(temporada.dataInicio)} – {formatarDataNumerica(temporada.dataFim)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Switch checked={temporada.ativa} onCheckedChange={() => alternarAtiva(temporada)} />
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
                      <EllipsisVertical />
                      <span className="sr-only">Ações da temporada</span>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => abrirEdicao(temporada)}>
                        <Pencil />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem variant="destructive" onClick={() => setTemporadaParaExcluir(temporada)}>
                        <Trash2 />
                        Remover
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <TemporadaFormDialog
        open={dialogAberto}
        onOpenChange={setDialogAberto}
        temporada={temporadaEmEdicao}
        onSalvo={handleTemporadaSalva}
      />

      <Dialog open={Boolean(temporadaParaExcluir)} onOpenChange={(open) => !open && setTemporadaParaExcluir(undefined)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Remover temporada?</DialogTitle>
            <DialogDescription>
              {temporadaParaExcluir &&
                `"${temporadaParaExcluir.nome}" deixará de ser usada no cálculo de tarifas. Essa ação não pode ser desfeita.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setTemporadaParaExcluir(undefined)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={confirmarExclusao} disabled={excluindo}>
              {excluindo ? "Removendo..." : "Remover"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
