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
import { Textarea } from "@/components/ui/textarea";
import { ApiError, createHospede, updateHospede } from "@/lib/api";
import { formatarCpf, formatarTelefone } from "@/lib/mock-data";
import type { Hospede } from "@/lib/types";

function HospedeForm({
  hospede,
  onOpenChange,
  onSalvo,
}: {
  hospede?: Hospede;
  onOpenChange: (open: boolean) => void;
  onSalvo: (hospede: Hospede) => void;
}) {
  const editando = Boolean(hospede);

  const [nome, setNome] = useState(hospede?.nome ?? "");
  const [telefone, setTelefone] = useState(hospede ? formatarTelefone(hospede.telefone) : "");
  const [email, setEmail] = useState(hospede?.email ?? "");
  const [cpf, setCpf] = useState(hospede?.cpf ? formatarCpf(hospede.cpf) : "");
  const [observacoes, setObservacoes] = useState(hospede?.observacoes ?? "");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");

    if (!nome.trim()) {
      setErro("Informe o nome do hóspede.");
      return;
    }
    if (!telefone.trim()) {
      setErro("Informe o telefone do hóspede.");
      return;
    }

    const dados = {
      nome: nome.trim(),
      telefone: telefone.trim(),
      email: email.trim() || undefined,
      cpf: cpf.trim() || undefined,
      observacoes: observacoes.trim() || undefined,
    };

    setSalvando(true);
    try {
      const salvo = editando ? await updateHospede(hospede!.id, dados) : await createHospede(dados);
      toast.success(editando ? "Hóspede atualizado com sucesso!" : "Hóspede cadastrado com sucesso!");
      onSalvo(salvo);
      onOpenChange(false);
    } catch (error) {
      setErro(error instanceof ApiError ? error.message : "Não foi possível salvar o hóspede.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>{editando ? "Editar hóspede" : "Novo hóspede"}</DialogTitle>
        <DialogDescription>
          {editando ? "Atualize os dados do hóspede." : "Cadastre um hóspede para usar em reservas."}
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 py-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="hospede-nome">Nome</Label>
          <Input
            id="hospede-nome"
            placeholder="Ex.: Maria da Silva"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="hospede-telefone">Telefone</Label>
            <Input
              id="hospede-telefone"
              placeholder="(00) 00000-0000"
              value={telefone}
              onChange={(e) => setTelefone(formatarTelefone(e.target.value))}
              maxLength={15}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="hospede-cpf">CPF (opcional)</Label>
            <Input
              id="hospede-cpf"
              placeholder="000.000.000-00"
              value={cpf}
              onChange={(e) => setCpf(formatarCpf(e.target.value))}
              maxLength={14}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="hospede-email">Email (opcional)</Label>
          <Input
            id="hospede-email"
            type="email"
            placeholder="hospede@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="hospede-observacoes">Observações (opcional)</Label>
          <Textarea
            id="hospede-observacoes"
            placeholder="Ex.: alergias, preferências, pedidos especiais"
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
          />
        </div>
      </div>

      {erro && <p className="text-sm text-destructive">{erro}</p>}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancelar
        </Button>
        <Button type="submit" disabled={salvando}>
          {salvando ? "Salvando..." : editando ? "Salvar alterações" : "Cadastrar hóspede"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function HospedeFormDialog({
  open,
  onOpenChange,
  hospede,
  onSalvo,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hospede?: Hospede;
  onSalvo: (hospede: Hospede) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && (
          <HospedeForm key={hospede?.id ?? "novo"} hospede={hospede} onOpenChange={onOpenChange} onSalvo={onSalvo} />
        )}
      </DialogContent>
    </Dialog>
  );
}
