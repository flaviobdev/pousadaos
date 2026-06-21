"use client";

import { useCallback, useEffect, useState } from "react";
import { CirclePlus, Contact, EllipsisVertical, Pencil, Trash2 } from "lucide-react";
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
import { HospedeFormDialog } from "@/components/hospedes/hospede-form-dialog";
import { ApiError, deleteHospede, getHospedes } from "@/lib/api";
import { formatarDataNumerica, mascararCpf } from "@/lib/mock-data";
import type { Hospede } from "@/lib/types";

const LIMITE_POR_PAGINA = 10;

export default function HospedesPage() {
  const [hospedes, setHospedes] = useState<Hospede[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [carregando, setCarregando] = useState(true);

  const [dialogAberto, setDialogAberto] = useState(false);
  const [hospedeEmEdicao, setHospedeEmEdicao] = useState<Hospede | undefined>(undefined);
  const [hospedeParaExcluir, setHospedeParaExcluir] = useState<Hospede | undefined>(undefined);
  const [excluindo, setExcluindo] = useState(false);

  const carregarHospedes = useCallback(() => {
    return getHospedes({ limit: LIMITE_POR_PAGINA, offset: (pagina - 1) * LIMITE_POR_PAGINA })
      .then((resposta) => {
        setHospedes(resposta.data);
        setTotal(resposta.total);
      })
      .catch(() => toast.error("Não foi possível carregar os hóspedes."))
      .finally(() => setCarregando(false));
  }, [pagina]);

  useEffect(() => {
    carregarHospedes();
  }, [carregarHospedes]);

  function abrirCriacao() {
    setHospedeEmEdicao(undefined);
    setDialogAberto(true);
  }

  function abrirEdicao(hospede: Hospede) {
    setHospedeEmEdicao(hospede);
    setDialogAberto(true);
  }

  function handleSalvo() {
    carregarHospedes();
  }

  async function confirmarExclusao() {
    if (!hospedeParaExcluir) return;
    setExcluindo(true);
    try {
      await deleteHospede(hospedeParaExcluir.id);
      toast.success("Hóspede excluído com sucesso!");
      setHospedeParaExcluir(undefined);
      if (hospedes.length === 1 && pagina > 1) {
        setPagina((atual) => atual - 1);
      } else {
        carregarHospedes();
      }
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível excluir o hóspede.");
    } finally {
      setExcluindo(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Hóspedes"
        description={`${total} ${total === 1 ? "hóspede cadastrado" : "hóspedes cadastrados"}`}
        action={
          <Button onClick={abrirCriacao}>
            <CirclePlus />
            Novo hóspede
          </Button>
        }
      />

      {carregando ? (
        <p className="text-sm text-muted-foreground">Carregando hóspedes...</p>
      ) : hospedes.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border/70 px-6 py-14 text-center">
          <Contact className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Nenhum hóspede cadastrado ainda.</p>
          <Button onClick={abrirCriacao}>
            <CirclePlus />
            Cadastrar hóspede
          </Button>
        </div>
      ) : (
        <div className="rounded-2xl border border-border/70 bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Telefone</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>CPF</TableHead>
                <TableHead>Cadastrado em</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {hospedes.map((hospede) => (
                <TableRow key={hospede.id}>
                  <TableCell className="font-medium text-foreground">{hospede.nome}</TableCell>
                  <TableCell className="text-muted-foreground">{hospede.telefone}</TableCell>
                  <TableCell className="text-muted-foreground">{hospede.email || "—"}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {hospede.cpf ? mascararCpf(hospede.cpf) : "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatarDataNumerica(hospede.createdAt)}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
                        <EllipsisVertical />
                        <span className="sr-only">Ações do hóspede</span>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => abrirEdicao(hospede)}>
                          <Pencil />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem variant="destructive" onClick={() => setHospedeParaExcluir(hospede)}>
                          <Trash2 />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination page={pagina} total={total} limit={LIMITE_POR_PAGINA} onPageChange={setPagina} />
        </div>
      )}

      <HospedeFormDialog
        open={dialogAberto}
        onOpenChange={setDialogAberto}
        hospede={hospedeEmEdicao}
        onSalvo={handleSalvo}
      />

      <Dialog
        open={Boolean(hospedeParaExcluir)}
        onOpenChange={(open) => !open && setHospedeParaExcluir(undefined)}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Excluir hóspede?</DialogTitle>
            <DialogDescription>
              {hospedeParaExcluir &&
                `"${hospedeParaExcluir.nome}" será removido e deixará de aparecer na lista de hóspedes. Essa ação não pode ser desfeita.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setHospedeParaExcluir(undefined)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={confirmarExclusao} disabled={excluindo}>
              {excluindo ? "Excluindo..." : "Excluir"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
