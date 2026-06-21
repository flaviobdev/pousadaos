"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, getPousada, updatePousada } from "@/lib/api";
import { formatarTelefone } from "@/lib/mock-data";
import type { Pousada } from "@/lib/types";

export default function ConfiguracoesPousadaPage() {
  const [pousada, setPousada] = useState<Pousada | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [cidade, setCidade] = useState("");
  const [estado, setEstado] = useState("");
  const [cep, setCep] = useState("");
  const [endereco, setEndereco] = useState("");
  const [chavePix, setChavePix] = useState("");
  const [nomeFavorecidoPix, setNomeFavorecidoPix] = useState("");

  useEffect(() => {
    getPousada()
      .then((p) => {
        setPousada(p);
        setNome(p.nome);
        setEmail(p.email);
        setTelefone(formatarTelefone(p.telefone));
        setCidade(p.cidade);
        setEstado(p.estado);
        setCep(p.cep);
        setEndereco(p.endereco);
        setChavePix(p.chavePix ?? "");
        setNomeFavorecidoPix(p.nomeFavorecidoPix ?? "");
      })
      .catch(() => toast.error("Não foi possível carregar os dados da pousada."))
      .finally(() => setCarregando(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");

    if (!nome.trim() || !email.trim() || !telefone.trim() || !cidade.trim() || !estado.trim() || !cep.trim() || !endereco.trim()) {
      setErro("Preencha todos os campos.");
      return;
    }

    setSalvando(true);
    try {
      const atualizada = await updatePousada({
        nome: nome.trim(),
        email: email.trim(),
        telefone: telefone.trim(),
        cidade: cidade.trim(),
        estado: estado.trim().toUpperCase(),
        cep: cep.trim(),
        endereco: endereco.trim(),
        chavePix: chavePix.trim() || undefined,
        nomeFavorecidoPix: nomeFavorecidoPix.trim() || undefined,
      });
      setPousada(atualizada);
      toast.success("Dados da pousada atualizados com sucesso!");
    } catch (error) {
      setErro(error instanceof ApiError ? error.message : "Não foi possível salvar os dados.");
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return <p className="text-sm text-muted-foreground">Carregando dados da pousada...</p>;
  }

  if (!pousada) {
    return <p className="text-sm text-muted-foreground">Não foi possível carregar os dados da pousada.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl rounded-2xl border border-border/70 bg-card p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="pousada-nome">Nome da pousada</Label>
          <Input id="pousada-nome" value={nome} onChange={(e) => setNome(e.target.value)} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pousada-email">Email de contato</Label>
          <Input id="pousada-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pousada-telefone">Telefone</Label>
          <Input
            id="pousada-telefone"
            value={telefone}
            onChange={(e) => setTelefone(formatarTelefone(e.target.value))}
          />
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="pousada-endereco">Endereço</Label>
          <Input id="pousada-endereco" value={endereco} onChange={(e) => setEndereco(e.target.value)} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pousada-cidade">Cidade</Label>
          <Input id="pousada-cidade" value={cidade} onChange={(e) => setCidade(e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pousada-estado">UF</Label>
            <Input
              id="pousada-estado"
              maxLength={2}
              value={estado}
              onChange={(e) => setEstado(e.target.value.toUpperCase())}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pousada-cep">CEP</Label>
            <Input id="pousada-cep" value={cep} onChange={(e) => setCep(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="mt-6 border-t border-border/70 pt-5">
        <p className="font-heading text-sm font-medium text-foreground">Pix</p>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Usado para montar a mensagem de cobrança de sinal enviada por WhatsApp.
        </p>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pousada-chave-pix">Chave Pix</Label>
            <Input
              id="pousada-chave-pix"
              placeholder="CPF, email, telefone ou chave aleatória"
              value={chavePix}
              onChange={(e) => setChavePix(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pousada-favorecido-pix">Nome do favorecido</Label>
            <Input
              id="pousada-favorecido-pix"
              placeholder="Opcional"
              value={nomeFavorecidoPix}
              onChange={(e) => setNomeFavorecidoPix(e.target.value)}
            />
          </div>
        </div>
      </div>

      {erro && <p className="mt-4 text-sm text-destructive">{erro}</p>}

      <div className="mt-6 flex justify-end">
        <Button type="submit" disabled={salvando}>
          {salvando ? "Salvando..." : "Salvar alterações"}
        </Button>
      </div>
    </form>
  );
}
