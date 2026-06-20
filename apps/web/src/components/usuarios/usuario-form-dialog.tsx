"use client";

import { useState } from "react";
import { Copy, TriangleAlert } from "lucide-react";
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
import { ApiError, createUsuario, updateUsuario } from "@/lib/api";
import type { RoleUsuario, Usuario } from "@/lib/types";
import { roleLabel } from "./usuario-badges";

const papeis: { value: RoleUsuario; label: string }[] = [
  { value: "RECEPCIONISTA", label: roleLabel.RECEPCIONISTA },
  { value: "ADMIN", label: roleLabel.ADMIN },
];

function CriarUsuarioForm({
  onOpenChange,
  onCriado,
}: {
  onOpenChange: (open: boolean) => void;
  onCriado: (usuario: Usuario) => void;
}) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<RoleUsuario>("RECEPCIONISTA");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [senhaTemporaria, setSenhaTemporaria] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");

    if (!nome.trim()) {
      setErro("Informe o nome do funcionário.");
      return;
    }
    if (!email.trim()) {
      setErro("Informe o email do funcionário.");
      return;
    }

    setSalvando(true);
    try {
      const criado = await createUsuario({ nome: nome.trim(), email: email.trim(), role });
      onCriado(criado);
      setSenhaTemporaria(criado.senhaTemporaria);
    } catch (error) {
      setErro(error instanceof ApiError ? error.message : "Não foi possível criar o usuário.");
    } finally {
      setSalvando(false);
    }
  }

  async function copiarSenha() {
    if (!senhaTemporaria) return;
    await navigator.clipboard.writeText(senhaTemporaria);
    toast.success("Senha copiada!");
  }

  if (senhaTemporaria) {
    return (
      <>
        <DialogHeader>
          <DialogTitle>Usuário criado</DialogTitle>
          <DialogDescription>Compartilhe a senha temporária com o funcionário.</DialogDescription>
        </DialogHeader>

        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-amber-700 dark:text-amber-400">
            <TriangleAlert className="size-4" />
            Copie e envie essa senha ao funcionário, ela não será mostrada novamente.
          </div>
          <div className="mt-3 flex items-center gap-2">
            <code className="flex-1 rounded-lg border border-border/70 bg-background px-3 py-2 font-mono text-sm">
              {senhaTemporaria}
            </code>
            <Button type="button" variant="outline" size="icon" onClick={copiarSenha}>
              <Copy />
              <span className="sr-only">Copiar senha</span>
            </Button>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" onClick={() => onOpenChange(false)}>
            Concluir
          </Button>
        </DialogFooter>
      </>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>Novo usuário</DialogTitle>
        <DialogDescription>Cadastre um novo funcionário da pousada.</DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 py-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="usuario-nome">Nome</Label>
          <Input
            id="usuario-nome"
            placeholder="Ex.: Ana Lima"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="usuario-email">Email</Label>
          <Input
            id="usuario-email"
            type="email"
            placeholder="ana@suapousada.com.br"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="usuario-papel">Papel</Label>
          <Select value={role} onValueChange={(v) => setRole(v as RoleUsuario)}>
            <SelectTrigger id="usuario-papel" className="w-full">
              <SelectValue>{(value: RoleUsuario) => roleLabel[value]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {papeis.map((p) => (
                <SelectItem key={p.value} value={p.value}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {erro && <p className="text-sm text-destructive">{erro}</p>}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancelar
        </Button>
        <Button type="submit" disabled={salvando}>
          {salvando ? "Criando..." : "Criar usuário"}
        </Button>
      </DialogFooter>
    </form>
  );
}

function EditarUsuarioForm({
  usuario,
  onOpenChange,
  onEditado,
}: {
  usuario: Usuario;
  onOpenChange: (open: boolean) => void;
  onEditado: (usuario: Usuario) => void;
}) {
  const [nome, setNome] = useState(usuario.nome);
  const [email, setEmail] = useState(usuario.email);
  const [role, setRole] = useState<RoleUsuario>(usuario.role);
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");

    if (!nome.trim()) {
      setErro("Informe o nome do funcionário.");
      return;
    }
    if (!email.trim()) {
      setErro("Informe o email do funcionário.");
      return;
    }

    setSalvando(true);
    try {
      const editado = await updateUsuario(usuario.id, { nome: nome.trim(), email: email.trim(), role });
      toast.success("Usuário atualizado com sucesso!");
      onEditado(editado);
      onOpenChange(false);
    } catch (error) {
      setErro(error instanceof ApiError ? error.message : "Não foi possível atualizar o usuário.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>Editar usuário</DialogTitle>
        <DialogDescription>Atualize os dados do funcionário.</DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 py-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="usuario-nome-edit">Nome</Label>
          <Input id="usuario-nome-edit" value={nome} onChange={(e) => setNome(e.target.value)} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="usuario-email-edit">Email</Label>
          <Input
            id="usuario-email-edit"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="usuario-papel-edit">Papel</Label>
          <Select value={role} onValueChange={(v) => setRole(v as RoleUsuario)}>
            <SelectTrigger id="usuario-papel-edit" className="w-full">
              <SelectValue>{(value: RoleUsuario) => roleLabel[value]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {papeis.map((p) => (
                <SelectItem key={p.value} value={p.value}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {erro && <p className="text-sm text-destructive">{erro}</p>}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancelar
        </Button>
        <Button type="submit" disabled={salvando}>
          {salvando ? "Salvando..." : "Salvar alterações"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function UsuarioFormDialog({
  open,
  onOpenChange,
  usuario,
  onCriado,
  onEditado,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  usuario?: Usuario;
  onCriado: (usuario: Usuario) => void;
  onEditado: (usuario: Usuario) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open &&
          (usuario ? (
            <EditarUsuarioForm
              key={usuario.id}
              usuario={usuario}
              onOpenChange={onOpenChange}
              onEditado={onEditado}
            />
          ) : (
            <CriarUsuarioForm key="novo" onOpenChange={onOpenChange} onCriado={onCriado} />
          ))}
      </DialogContent>
    </Dialog>
  );
}
