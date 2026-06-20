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
import { ApiError, resetarSenhaUsuario } from "@/lib/api";
import { gerarSenhaTemporaria } from "@/lib/senha";
import type { Usuario } from "@/lib/types";

function ResetarSenhaConteudo({
  usuario,
  onOpenChange,
}: {
  usuario: Usuario;
  onOpenChange: (open: boolean) => void;
}) {
  const [senhaGerada, setSenhaGerada] = useState<string | null>(null);
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function confirmar() {
    setErro("");
    setSalvando(true);
    try {
      const novaSenha = gerarSenhaTemporaria();
      await resetarSenhaUsuario(usuario.id, novaSenha);
      setSenhaGerada(novaSenha);
    } catch (error) {
      setErro(error instanceof ApiError ? error.message : "Não foi possível resetar a senha.");
    } finally {
      setSalvando(false);
    }
  }

  async function copiarSenha() {
    if (!senhaGerada) return;
    await navigator.clipboard.writeText(senhaGerada);
    toast.success("Senha copiada!");
  }

  if (senhaGerada) {
    return (
      <>
        <DialogHeader>
          <DialogTitle>Senha redefinida</DialogTitle>
          <DialogDescription>Compartilhe a nova senha temporária com {usuario.nome}.</DialogDescription>
        </DialogHeader>

        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-amber-700 dark:text-amber-400">
            <TriangleAlert className="size-4" />
            Copie e envie essa senha ao funcionário, ela não será mostrada novamente.
          </div>
          <div className="mt-3 flex items-center gap-2">
            <code className="flex-1 rounded-lg border border-border/70 bg-background px-3 py-2 font-mono text-sm">
              {senhaGerada}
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
    <>
      <DialogHeader>
        <DialogTitle>Resetar senha de {usuario.nome}?</DialogTitle>
        <DialogDescription>
          Uma nova senha temporária será gerada e a senha atual deixará de funcionar.
        </DialogDescription>
      </DialogHeader>

      {erro && <p className="text-sm text-destructive">{erro}</p>}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancelar
        </Button>
        <Button type="button" onClick={confirmar} disabled={salvando}>
          {salvando ? "Gerando..." : "Resetar senha"}
        </Button>
      </DialogFooter>
    </>
  );
}

export function ResetarSenhaDialog({
  open,
  onOpenChange,
  usuario,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  usuario?: Usuario;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        {open && usuario && (
          <ResetarSenhaConteudo key={usuario.id} usuario={usuario} onOpenChange={onOpenChange} />
        )}
      </DialogContent>
    </Dialog>
  );
}
