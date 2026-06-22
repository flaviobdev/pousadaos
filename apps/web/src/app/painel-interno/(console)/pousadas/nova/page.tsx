"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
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
import { criarPousadaAdmin, type PousadaAdminCriada } from "@/lib/api-painel-interno";
import { ApiError } from "@/lib/api";
import type { CicloCobranca } from "@/lib/types";

const ciclos: { value: CicloCobranca; label: string }[] = [
  { value: "MENSAL", label: "Mensal" },
  { value: "ANUAL", label: "Anual" },
];

export default function NovaPousadaPage() {
  const router = useRouter();

  const [nome, setNome] = useState("");
  const [cidade, setCidade] = useState("");
  const [estado, setEstado] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [chavePix, setChavePix] = useState("");
  const [cicloCobranca, setCicloCobranca] = useState<CicloCobranca>("MENSAL");
  const [adminNome, setAdminNome] = useState("");
  const [adminEmail, setAdminEmail] = useState("");

  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [criada, setCriada] = useState<PousadaAdminCriada | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");

    if (!nome.trim() || !cidade.trim() || !estado.trim() || !email.trim() || !telefone.trim()) {
      setErro("Preencha todos os dados da pousada.");
      return;
    }
    if (!adminNome.trim() || !adminEmail.trim()) {
      setErro("Preencha nome e email do primeiro admin.");
      return;
    }

    setSalvando(true);
    try {
      const resultado = await criarPousadaAdmin({
        nome: nome.trim(),
        cidade: cidade.trim(),
        estado: estado.trim(),
        email: email.trim(),
        telefone: telefone.trim(),
        chavePix: chavePix.trim() || undefined,
        cicloCobranca,
        adminNome: adminNome.trim(),
        adminEmail: adminEmail.trim(),
      });
      setCriada(resultado);
    } catch (error) {
      setErro(error instanceof ApiError ? error.message : "Não foi possível criar a pousada.");
    } finally {
      setSalvando(false);
    }
  }

  async function copiarSenha() {
    if (!criada) return;
    await navigator.clipboard.writeText(criada.senhaTemporaria);
    toast.success("Senha copiada.");
  }

  if (criada) {
    return (
      <div className="max-w-md">
        <PageHeader title="Pousada criada" description={criada.pousada.nome} />

        <div className="rounded-2xl border border-[var(--pi-status-suspensa)]/40 bg-[var(--pi-status-suspensa)]/10 p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-[var(--pi-status-suspensa)]">
            <TriangleAlert className="size-4" />
            Copie e envie essas credenciais ao cliente — não serão mostradas novamente.
          </div>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="font-mono">{criada.admin.email}</dd>
            </div>
          </dl>
          <div className="mt-3 flex items-center gap-2">
            <code className="flex-1 rounded-lg border border-border/70 bg-background px-3 py-2 font-mono text-sm">
              {criada.senhaTemporaria}
            </code>
            <Button type="button" variant="outline" size="icon" onClick={copiarSenha}>
              <Copy />
              <span className="sr-only">Copiar senha</span>
            </Button>
          </div>
        </div>

        <Button type="button" className="mt-6" onClick={() => router.push(`/painel-interno/pousadas/${criada.pousada.id}`)}>
          Ver pousada
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-lg">
      <PageHeader title="Nova pousada" description="Cadastra a pousada e o primeiro usuário admin dela." />

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <fieldset className="rounded-2xl border border-border/70 bg-card p-5">
          <legend className="px-1 text-sm font-medium text-foreground">Dados da pousada</legend>
          <div className="mt-3 grid gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pi-nome">Nome</Label>
              <Input id="pi-nome" value={nome} onChange={(e) => setNome(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="pi-cidade">Cidade</Label>
                <Input id="pi-cidade" value={cidade} onChange={(e) => setCidade(e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="pi-estado">Estado (UF)</Label>
                <Input id="pi-estado" maxLength={2} value={estado} onChange={(e) => setEstado(e.target.value.toUpperCase())} />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pi-email">Email</Label>
              <Input id="pi-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pi-telefone">Telefone</Label>
              <Input id="pi-telefone" value={telefone} onChange={(e) => setTelefone(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pi-chave-pix">Chave Pix (opcional)</Label>
              <Input id="pi-chave-pix" value={chavePix} onChange={(e) => setChavePix(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pi-ciclo">Ciclo de cobrança</Label>
              <Select value={cicloCobranca} onValueChange={(v) => setCicloCobranca(v as CicloCobranca)}>
                <SelectTrigger id="pi-ciclo" className="w-full">
                  <SelectValue>{(value: CicloCobranca) => ciclos.find((c) => c.value === value)?.label}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {ciclos.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </fieldset>

        <fieldset className="rounded-2xl border border-border/70 bg-card p-5">
          <legend className="px-1 text-sm font-medium text-foreground">Primeiro usuário (admin)</legend>
          <div className="mt-3 grid gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pi-admin-nome">Nome</Label>
              <Input id="pi-admin-nome" value={adminNome} onChange={(e) => setAdminNome(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pi-admin-email">Email</Label>
              <Input id="pi-admin-email" type="email" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} />
            </div>
            <p className="text-xs text-muted-foreground">A senha é gerada automaticamente na criação.</p>
          </div>
        </fieldset>

        {erro && <p className="text-sm text-destructive">{erro}</p>}

        <Button type="submit" disabled={salvando}>
          {salvando ? "Criando..." : "Criar pousada"}
        </Button>
      </form>
    </div>
  );
}
