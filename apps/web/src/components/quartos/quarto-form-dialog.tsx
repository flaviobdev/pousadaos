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
import { ApiError, createQuarto, updateQuarto } from "@/lib/api";
import type { CategoriaQuarto, Quarto } from "@/lib/types";

const categorias: { value: CategoriaQuarto; label: string }[] = [
  { value: "Standard", label: "Standard" },
  { value: "Luxo", label: "Luxo" },
  { value: "Suíte Master", label: "Suíte Master" },
];

function QuartoForm({
  quarto,
  pousadaId,
  onOpenChange,
  onSalvo,
}: {
  quarto?: Quarto;
  pousadaId: string;
  onOpenChange: (open: boolean) => void;
  onSalvo: (quarto: Quarto) => void;
}) {
  const editando = Boolean(quarto);

  const [nome, setNome] = useState(quarto?.nome ?? "");
  const [categoria, setCategoria] = useState<CategoriaQuarto>(quarto?.categoria ?? "Standard");
  const [capacidade, setCapacidade] = useState(String(quarto?.capacidade ?? 2));
  const [diaria, setDiaria] = useState(quarto ? String(quarto.diaria) : "");
  const [comodidades, setComodidades] = useState(quarto?.comodidades.join(", ") ?? "");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");

    if (!nome.trim()) {
      setErro("Informe o nome do quarto.");
      return;
    }
    const capacidadeNum = Number(capacidade);
    const diariaNum = Number(diaria);
    if (!capacidadeNum || capacidadeNum < 1) {
      setErro("A capacidade precisa ser de pelo menos 1 hóspede.");
      return;
    }
    if (!diariaNum || diariaNum < 1) {
      setErro("Informe um valor de diária válido.");
      return;
    }

    const comodidadesList = comodidades
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    setSalvando(true);
    try {
      const salvo = editando
        ? await updateQuarto(quarto!.id, {
            nome: nome.trim(),
            categoria,
            capacidade: capacidadeNum,
            diaria: diariaNum,
            comodidades: comodidadesList,
          })
        : await createQuarto({
            nome: nome.trim(),
            categoria,
            capacidade: capacidadeNum,
            diaria: diariaNum,
            status: "livre",
            comodidades: comodidadesList,
            pousadaId,
          });

      toast.success(editando ? "Quarto atualizado com sucesso!" : "Quarto criado com sucesso!");
      onSalvo(salvo);
      onOpenChange(false);
    } catch (error) {
      setErro(error instanceof ApiError ? error.message : "Não foi possível salvar o quarto.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>{editando ? "Editar quarto" : "Novo quarto"}</DialogTitle>
        <DialogDescription>
          {editando
            ? "Atualize os dados do quarto."
            : "Preencha os dados para cadastrar um novo quarto."}
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 py-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="quarto-nome">Nome do quarto</Label>
          <Input
            id="quarto-nome"
            placeholder="Ex.: Coqueiro 03"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="quarto-categoria">Categoria</Label>
            <Select value={categoria} onValueChange={(v) => setCategoria(v as CategoriaQuarto)}>
              <SelectTrigger id="quarto-categoria" className="w-full">
                <SelectValue>
                  {(value: CategoriaQuarto) => categorias.find((c) => c.value === value)?.label}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {categorias.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="quarto-capacidade">Capacidade</Label>
            <Input
              id="quarto-capacidade"
              type="number"
              min={1}
              value={capacidade}
              onChange={(e) => setCapacidade(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="quarto-diaria">Valor da diária (R$)</Label>
          <Input
            id="quarto-diaria"
            type="number"
            min={0}
            placeholder="0"
            value={diaria}
            onChange={(e) => setDiaria(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="quarto-comodidades">Comodidades</Label>
          <Input
            id="quarto-comodidades"
            placeholder="Ex.: Ar-condicionado, Frigobar, Varanda"
            value={comodidades}
            onChange={(e) => setComodidades(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">Separe cada item por vírgula.</p>
        </div>
      </div>

      {erro && <p className="text-sm text-destructive">{erro}</p>}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancelar
        </Button>
        <Button type="submit" disabled={salvando}>
          {salvando ? "Salvando..." : editando ? "Salvar alterações" : "Criar quarto"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function QuartoFormDialog({
  open,
  onOpenChange,
  quarto,
  pousadaId,
  onSalvo,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quarto?: Quarto;
  pousadaId: string;
  onSalvo: (quarto: Quarto) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && (
          <QuartoForm
            key={quarto?.id ?? "novo"}
            quarto={quarto}
            pousadaId={pousadaId}
            onOpenChange={onOpenChange}
            onSalvo={onSalvo}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
