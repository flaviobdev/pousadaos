"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PousadaStatusBadge } from "@/components/painel-interno/pousada-status-badge";
import {
  alterarStatusPousadaAdmin,
  editarPousadaAdmin,
  excluirPousadaAdmin,
  getPousadaAdmin,
  type PousadaAdminDetalhe,
  type PousadaAdminStatus,
} from "@/lib/api-painel-interno";
import { ApiError } from "@/lib/api";

const statusOptions: { value: PousadaAdminStatus; label: string }[] = [
  { value: "ATIVA", label: "Ativa" },
  { value: "SUSPENSA", label: "Suspensa" },
  { value: "CANCELADA", label: "Cancelada" },
];

function formatarDataHora(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR");
}

export default function PousadaAdminDetalhePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [pousada, setPousada] = useState<PousadaAdminDetalhe | null>(null);
  const [carregando, setCarregando] = useState(true);

  const [campos, setCampos] = useState({
    nome: "",
    email: "",
    telefone: "",
    cidade: "",
    estado: "",
    cep: "",
    endereco: "",
    chavePix: "",
  });
  const [salvandoCadastro, setSalvandoCadastro] = useState(false);

  const [novoStatus, setNovoStatus] = useState<PousadaAdminStatus | null>(null);
  const [alterandoStatus, setAlterandoStatus] = useState(false);

  const [excluirAberto, setExcluirAberto] = useState(false);
  const [confirmacaoNome, setConfirmacaoNome] = useState("");
  const [excluindo, setExcluindo] = useState(false);

  const carregar = useCallback(() => {
    return getPousadaAdmin(id)
      .then((dados) => {
        setPousada(dados);
        setCampos({
          nome: dados.nome,
          email: dados.email,
          telefone: dados.telefone,
          cidade: dados.cidade,
          estado: dados.estado,
          cep: dados.cep,
          endereco: dados.endereco,
          chavePix: dados.chavePix ?? "",
        });
      })
      .catch(() => toast.error("Não foi possível carregar a pousada."))
      .finally(() => setCarregando(false));
  }, [id]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function salvarCadastro(e: React.FormEvent) {
    e.preventDefault();
    setSalvandoCadastro(true);
    try {
      const atualizada = await editarPousadaAdmin(id, campos);
      setPousada((atual) => (atual ? { ...atual, ...atualizada } : atual));
      toast.success("Dados atualizados.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível salvar.");
    } finally {
      setSalvandoCadastro(false);
    }
  }

  async function confirmarAlteracaoStatus() {
    if (!novoStatus) return;
    setAlterandoStatus(true);
    try {
      const atualizada = await alterarStatusPousadaAdmin(id, novoStatus);
      setPousada((atual) => (atual ? { ...atual, ...atualizada } : atual));
      toast.success("Status atualizado.");
      setNovoStatus(null);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível atualizar o status.");
    } finally {
      setAlterandoStatus(false);
    }
  }

  async function confirmarExclusao() {
    if (!pousada) return;
    setExcluindo(true);
    try {
      await excluirPousadaAdmin(id);
      toast.success("Pousada excluída definitivamente.");
      router.push("/painel-interno/pousadas");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível excluir a pousada.");
      setExcluindo(false);
    }
  }

  if (carregando || !pousada) {
    return <p className="text-sm text-muted-foreground">Carregando pousada...</p>;
  }

  const nomeConfirmaExclusao = confirmacaoNome.trim() === pousada.nome;

  return (
    <div>
      <PageHeader
        title={pousada.nome}
        description={`Cliente desde ${formatarDataHora(pousada.createdAt)}`}
        action={<PousadaStatusBadge status={pousada.status} />}
      />

      <div className="mb-6 grid grid-cols-3 gap-4">
        <div className="rounded-2xl border border-border/70 bg-card p-4">
          <p className="font-mono text-2xl text-foreground">{pousada.totalQuartos}</p>
          <p className="text-sm text-muted-foreground">quartos cadastrados</p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-4">
          <p className="font-mono text-2xl text-foreground">{pousada.totalReservas}</p>
          <p className="text-sm text-muted-foreground">reservas no total</p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-4">
          <p className="font-mono text-2xl text-foreground">{pousada.totalHospedes}</p>
          <p className="text-sm text-muted-foreground">hóspedes cadastrados</p>
        </div>
      </div>

      <div className="mb-6 rounded-2xl border border-border/70 bg-card p-5">
        <h2 className="mb-3 text-sm font-medium text-foreground">Status da conta</h2>
        <div className="flex flex-wrap items-center gap-2">
          {statusOptions.map((opcao) => (
            <Button
              key={opcao.value}
              type="button"
              variant={opcao.value === pousada.status ? "default" : "outline"}
              size="sm"
              disabled={opcao.value === pousada.status}
              onClick={() => setNovoStatus(opcao.value)}
            >
              {opcao.label}
            </Button>
          ))}
        </div>
      </div>

      <form onSubmit={salvarCadastro} className="mb-6 rounded-2xl border border-border/70 bg-card p-5">
        <h2 className="mb-3 text-sm font-medium text-foreground">Dados cadastrais</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ed-nome">Nome</Label>
            <Input id="ed-nome" value={campos.nome} onChange={(e) => setCampos((c) => ({ ...c, nome: e.target.value }))} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ed-email">Email</Label>
            <Input id="ed-email" value={campos.email} onChange={(e) => setCampos((c) => ({ ...c, email: e.target.value }))} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ed-telefone">Telefone</Label>
            <Input id="ed-telefone" value={campos.telefone} onChange={(e) => setCampos((c) => ({ ...c, telefone: e.target.value }))} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ed-cidade">Cidade</Label>
            <Input id="ed-cidade" value={campos.cidade} onChange={(e) => setCampos((c) => ({ ...c, cidade: e.target.value }))} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ed-estado">Estado</Label>
            <Input id="ed-estado" value={campos.estado} onChange={(e) => setCampos((c) => ({ ...c, estado: e.target.value }))} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ed-cep">CEP</Label>
            <Input id="ed-cep" value={campos.cep} onChange={(e) => setCampos((c) => ({ ...c, cep: e.target.value }))} />
          </div>
          <div className="col-span-2 flex flex-col gap-1.5">
            <Label htmlFor="ed-endereco">Endereço</Label>
            <Input id="ed-endereco" value={campos.endereco} onChange={(e) => setCampos((c) => ({ ...c, endereco: e.target.value }))} />
          </div>
          <div className="col-span-2 flex flex-col gap-1.5">
            <Label htmlFor="ed-pix">Chave Pix</Label>
            <Input id="ed-pix" value={campos.chavePix} onChange={(e) => setCampos((c) => ({ ...c, chavePix: e.target.value }))} />
          </div>
        </div>
        <Button type="submit" className="mt-4" disabled={salvandoCadastro}>
          {salvandoCadastro ? "Salvando..." : "Salvar alterações"}
        </Button>
      </form>

      <div className="mb-6 rounded-2xl border border-border/70 bg-card">
        <h2 className="px-5 pt-5 pb-3 text-sm font-medium text-foreground">Usuários</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Papel</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pousada.usuarios.map((usuario) => (
              <TableRow key={usuario.id}>
                <TableCell>{usuario.nome}</TableCell>
                <TableCell className="font-mono text-muted-foreground">{usuario.email}</TableCell>
                <TableCell>{usuario.role === "ADMIN" ? "Admin" : "Recepcionista"}</TableCell>
                <TableCell>{usuario.ativo ? "Ativo" : "Desativado"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {pousada.historico.length > 0 && (
        <div className="mb-6 rounded-2xl border border-border/70 bg-card p-5">
          <h2 className="mb-3 text-sm font-medium text-foreground">Histórico</h2>
          <ul className="flex flex-col gap-2 text-sm">
            {pousada.historico.map((item) => (
              <li key={item.id} className="flex justify-between gap-3 text-muted-foreground">
                <span>{item.descricao}</span>
                <span className="font-mono text-xs whitespace-nowrap">{formatarDataHora(item.createdAt)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-2xl border border-destructive/40 bg-destructive/5 p-5">
        <h2 className="mb-1 text-sm font-medium text-destructive">Excluir pousada</h2>
        <p className="mb-3 text-sm text-muted-foreground">
          Remove a pousada e todos os dados associados (quartos, reservas, hóspedes, usuários). Não pode ser desfeito.
        </p>
        <Button type="button" variant="destructive" onClick={() => setExcluirAberto(true)}>
          Excluir definitivamente
        </Button>
      </div>

      <Dialog open={novoStatus !== null} onOpenChange={(open) => !open && setNovoStatus(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {novoStatus && `Mudar status para "${statusOptions.find((o) => o.value === novoStatus)?.label}"?`}
            </DialogTitle>
            <DialogDescription>
              {novoStatus === "SUSPENSA" &&
                "Os usuários dessa pousada não vão conseguir fazer login em /app até a conta voltar a ficar ativa."}
              {novoStatus === "CANCELADA" &&
                "Os usuários dessa pousada não vão mais conseguir fazer login. Os dados continuam guardados."}
              {novoStatus === "ATIVA" && "Os usuários dessa pousada voltam a conseguir fazer login normalmente."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setNovoStatus(null)}>
              Cancelar
            </Button>
            <Button onClick={confirmarAlteracaoStatus} disabled={alterandoStatus}>
              {alterandoStatus ? "Atualizando..." : "Confirmar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={excluirAberto}
        onOpenChange={(open) => {
          setExcluirAberto(open);
          if (!open) setConfirmacaoNome("");
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Excluir &ldquo;{pousada.nome}&rdquo;?</DialogTitle>
            <DialogDescription>
              Essa ação é definitiva e não pode ser desfeita. Digite o nome exato da pousada para confirmar.
            </DialogDescription>
          </DialogHeader>
          <Input
            value={confirmacaoNome}
            onChange={(e) => setConfirmacaoNome(e.target.value)}
            placeholder={pousada.nome}
            autoFocus
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setExcluirAberto(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" disabled={!nomeConfirmaExclusao || excluindo} onClick={confirmarExclusao}>
              {excluindo ? "Excluindo..." : "Excluir definitivamente"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
