"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ApiError, atualizarTemporada, criarTemporada } from "@/lib/api";
import { hojeISO } from "@/lib/mock-data";
import type { Temporada, TipoTemporada } from "@/lib/types";

const tipos: { value: TipoTemporada; label: string }[] = [
  { value: "ALTA", label: "Alta temporada" },
  { value: "BAIXA", label: "Baixa temporada" },
];

function TemporadaForm({
  temporada,
  onOpenChange,
  onSalvo,
}: {
  temporada?: Temporada;
  onOpenChange: (open: boolean) => void;
  onSalvo: (temporada: Temporada) => void;
}) {
  const editando = Boolean(temporada);

  const [nome, setNome] = useState(temporada?.nome ?? "");
  const [tipo, setTipo] = useState<TipoTemporada>(temporada?.tipo ?? "ALTA");
  const [dataInicio, setDataInicio] = useState(temporada?.dataInicio ?? hojeISO());
  const [dataFim, setDataFim] = useState(temporada?.dataFim ?? hojeISO());
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");

    if (!nome.trim()) {
      setErro("Dê um nome pra essa temporada.");
      return;
    }
    if (!dataInicio || !dataFim || dataFim <= dataInicio) {
      setErro("A data de fim precisa ser depois da data de início.");
      return;
    }

    setSalvando(true);
    try {
      const salva = editando
        ? await atualizarTemporada(temporada!.id, { nome: nome.trim(), tipo, dataInicio, dataFim })
        : await criarTemporada({ nome: nome.trim(), tipo, dataInicio, dataFim });

      toast.success(editando ? "Temporada atualizada." : "Temporada criada.");
      onSalvo(salva);
      onOpenChange(false);
    } catch (error) {
      setErro(error instanceof ApiError ? error.message : "Não foi possível salvar a temporada.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>{editando ? "Editar temporada" : "Nova temporada"}</DialogTitle>
        <DialogDescription>
          {editando
            ? "Atualize o período ou o tipo dessa temporada."
            : "Defina um período de alta ou baixa temporada para a pousada."}
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 py-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="temporada-nome">Nome</Label>
          <Input
            id="temporada-nome"
            placeholder="Ex.: Verão 2026, Carnaval 2026"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="temporada-tipo">Tipo</Label>
          <Select value={tipo} onValueChange={(v) => setTipo(v as TipoTemporada)}>
            <SelectTrigger id="temporada-tipo" className="w-full">
              <SelectValue>{(value: TipoTemporada) => tipos.find((t) => t.value === value)?.label}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {tipos.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="temporada-inicio">Data início</Label>
            <Input
              id="temporada-inicio"
              type="date"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="temporada-fim">Data fim</Label>
            <Input id="temporada-fim" type="date" value={dataFim} onChange={(e) => setDataFim(e.target.value)} />
          </div>
        </div>
      </div>

      {erro && <p className="text-sm text-destructive">{erro}</p>}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancelar
        </Button>
        <Button type="submit" disabled={salvando}>
          {salvando ? "Salvando..." : editando ? "Salvar alterações" : "Criar temporada"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function TemporadaFormDialog({
  open,
  onOpenChange,
  temporada,
  onSalvo,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  temporada?: Temporada;
  onSalvo: (temporada: Temporada) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && (
          <TemporadaForm
            key={temporada?.id ?? "novo"}
            temporada={temporada}
            onOpenChange={onOpenChange}
            onSalvo={onSalvo}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
