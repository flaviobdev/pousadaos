"use client";

import { useCallback, useEffect, useState } from "react";
import { CirclePlus, EllipsisVertical, KeyRound, Pencil, Power, PowerOff, Users } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Pagination } from "@/components/ui/pagination";
import { RoleBadge, StatusUsuarioBadge } from "@/components/usuarios/usuario-badges";
import { UsuarioFormDialog } from "@/components/usuarios/usuario-form-dialog";
import { ResetarSenhaDialog } from "@/components/usuarios/resetar-senha-dialog";
import { ApiError, desativarUsuario, getUsuarios, reativarUsuario } from "@/lib/api";
import { useSessionUsuario } from "@/lib/auth";
import type { Usuario } from "@/lib/types";

const LIMITE_POR_PAGINA = 10;

export default function UsuariosPage() {
  const usuarioLogado = useSessionUsuario();

  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [carregando, setCarregando] = useState(true);

  const [dialogAberto, setDialogAberto] = useState(false);
  const [usuarioEmEdicao, setUsuarioEmEdicao] = useState<Usuario | undefined>(undefined);
  const [usuarioParaDesativar, setUsuarioParaDesativar] = useState<Usuario | undefined>(undefined);
  const [usuarioParaResetarSenha, setUsuarioParaResetarSenha] = useState<Usuario | undefined>(undefined);
  const [processandoId, setProcessandoId] = useState<string | undefined>(undefined);

  const carregarUsuarios = useCallback(() => {
    return getUsuarios({ limit: LIMITE_POR_PAGINA, offset: (pagina - 1) * LIMITE_POR_PAGINA })
      .then((resposta) => {
        setUsuarios(resposta.data);
        setTotal(resposta.total);
      })
      .catch(() => toast.error("Não foi possível carregar os usuários."))
      .finally(() => setCarregando(false));
  }, [pagina]);

  useEffect(() => {
    if (!usuarioLogado || usuarioLogado.role !== "ADMIN") return;
    carregarUsuarios();
  }, [usuarioLogado, carregarUsuarios]);

  if (usuarioLogado && usuarioLogado.role !== "ADMIN") {
    return (
      <div>
        <PageHeader title="Usuários" />
        <p className="text-sm text-muted-foreground">Esta área é restrita a administradores.</p>
      </div>
    );
  }

  const adminsAtivos = usuarios.filter((u) => u.role === "ADMIN" && u.ativo).length;

  function abrirCriacao() {
    setUsuarioEmEdicao(undefined);
    setDialogAberto(true);
  }

  function abrirEdicao(usuario: Usuario) {
    setUsuarioEmEdicao(usuario);
    setDialogAberto(true);
  }

  function handleCriado() {
    carregarUsuarios();
  }

  function handleEditado(usuario: Usuario) {
    setUsuarios((atual) => atual.map((u) => (u.id === usuario.id ? usuario : u)));
  }

  async function confirmarDesativacao() {
    if (!usuarioParaDesativar) return;
    setProcessandoId(usuarioParaDesativar.id);
    try {
      const atualizado = await desativarUsuario(usuarioParaDesativar.id);
      setUsuarios((atual) => atual.map((u) => (u.id === atualizado.id ? atualizado : u)));
      toast.success("Usuário desativado.");
      setUsuarioParaDesativar(undefined);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível desativar o usuário.");
    } finally {
      setProcessandoId(undefined);
    }
  }

  async function reativar(usuario: Usuario) {
    setProcessandoId(usuario.id);
    try {
      const atualizado = await reativarUsuario(usuario.id);
      setUsuarios((atual) => atual.map((u) => (u.id === atualizado.id ? atualizado : u)));
      toast.success("Usuário reativado.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível reativar o usuário.");
    } finally {
      setProcessandoId(undefined);
    }
  }

  return (
    <div>
      <PageHeader
        title="Usuários"
        description={`${total} ${total === 1 ? "funcionário cadastrado" : "funcionários cadastrados"}`}
        action={
          <Button onClick={abrirCriacao}>
            <CirclePlus />
            Novo usuário
          </Button>
        }
      />

      {carregando ? (
        <p className="text-sm text-muted-foreground">Carregando usuários...</p>
      ) : usuarios.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border/70 px-6 py-14 text-center">
          <Users className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Nenhum funcionário cadastrado ainda.</p>
          <Button onClick={abrirCriacao}>
            <CirclePlus />
            Cadastrar funcionário
          </Button>
        </div>
      ) : (
        <div className="rounded-2xl border border-border/70 bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Papel</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {usuarios.map((usuario) => {
                const ehVoceMesmo = usuario.id === usuarioLogado?.id;
                const ultimoAdminAtivo = usuario.role === "ADMIN" && usuario.ativo && adminsAtivos <= 1;
                const processando = processandoId === usuario.id;

                return (
                  <TableRow key={usuario.id}>
                    <TableCell className="font-medium text-foreground">
                      {usuario.nome}
                      {ehVoceMesmo && <span className="ml-1.5 text-xs text-muted-foreground">(você)</span>}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{usuario.email}</TableCell>
                    <TableCell>
                      <RoleBadge role={usuario.role} />
                    </TableCell>
                    <TableCell>
                      <StatusUsuarioBadge ativo={usuario.ativo} />
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
                          <EllipsisVertical />
                          <span className="sr-only">Ações do usuário</span>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => abrirEdicao(usuario)}>
                            <Pencil />
                            Editar
                          </DropdownMenuItem>

                          {!ehVoceMesmo && (
                            <>
                              {usuario.ativo ? (
                                <DropdownMenuItem
                                  variant="destructive"
                                  disabled={ultimoAdminAtivo}
                                  title={
                                    ultimoAdminAtivo
                                      ? "Não é possível desativar o último administrador ativo."
                                      : undefined
                                  }
                                  onClick={() => !ultimoAdminAtivo && setUsuarioParaDesativar(usuario)}
                                >
                                  <PowerOff />
                                  Desativar
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem disabled={processando} onClick={() => reativar(usuario)}>
                                  <Power />
                                  Reativar
                                </DropdownMenuItem>
                              )}

                              <DropdownMenuItem onClick={() => setUsuarioParaResetarSenha(usuario)}>
                                <KeyRound />
                                Resetar senha
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <Pagination page={pagina} total={total} limit={LIMITE_POR_PAGINA} onPageChange={setPagina} />
        </div>
      )}

      <UsuarioFormDialog
        open={dialogAberto}
        onOpenChange={setDialogAberto}
        usuario={usuarioEmEdicao}
        onCriado={handleCriado}
        onEditado={handleEditado}
      />

      <ResetarSenhaDialog
        open={Boolean(usuarioParaResetarSenha)}
        onOpenChange={(open) => !open && setUsuarioParaResetarSenha(undefined)}
        usuario={usuarioParaResetarSenha}
      />

      <Dialog
        open={Boolean(usuarioParaDesativar)}
        onOpenChange={(open) => !open && setUsuarioParaDesativar(undefined)}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Desativar usuário?</DialogTitle>
            <DialogDescription>
              {usuarioParaDesativar &&
                `"${usuarioParaDesativar.nome}" não conseguirá mais entrar no sistema até ser reativado.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setUsuarioParaDesativar(undefined)}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={confirmarDesativacao}
              disabled={processandoId === usuarioParaDesativar?.id}
            >
              {processandoId === usuarioParaDesativar?.id ? "Desativando..." : "Desativar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
