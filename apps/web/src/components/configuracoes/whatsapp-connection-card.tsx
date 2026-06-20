"use client";

import { useEffect, useState } from "react";
import { QrCode } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ApiError, conectarWhatsapp, desconectarWhatsapp, getWhatsappStatus } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { StatusInstanciaWhatsapp } from "@/lib/types";

const INTERVALO_POLLING_MS = 3000;

const statusInfo: Record<StatusInstanciaWhatsapp, { label: string; dot: string }> = {
  open: { label: "Conectado", dot: "bg-status-livre-foreground" },
  connecting: { label: "Conectando...", dot: "bg-status-limpeza-foreground" },
  close: { label: "Desconectado", dot: "bg-muted-foreground/40" },
};

export function WhatsappConnectionCard({
  onStatusChange,
}: {
  onStatusChange?: (status: StatusInstanciaWhatsapp | null) => void;
}) {
  const [status, setStatus] = useState<StatusInstanciaWhatsapp | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [dialogAberto, setDialogAberto] = useState(false);
  const [conectando, setConectando] = useState(false);
  const [desconectando, setDesconectando] = useState(false);

  useEffect(() => {
    onStatusChange?.(status);
  }, [status, onStatusChange]);

  useEffect(() => {
    getWhatsappStatus()
      .then(setStatus)
      .catch(() => toast.error("Não foi possível consultar o status do WhatsApp."));
  }, []);

  // Continua verificando enquanto não estiver conectado, independente do modal do QR
  // estar aberto — é o que detecta a conexão mesmo se o modal já tiver sido fechado.
  useEffect(() => {
    if (status === null || status === "open") return;

    let ativo = true;
    const interval = setInterval(async () => {
      try {
        const novoStatus = await getWhatsappStatus();
        if (!ativo) return;
        if (novoStatus === "open") {
          setDialogAberto(false);
          setQrCode(null);
          toast.success("WhatsApp conectado!");
        }
        setStatus(novoStatus);
      } catch {
        // mantém o último status conhecido em caso de falha pontual de rede
      }
    }, INTERVALO_POLLING_MS);

    return () => {
      ativo = false;
      clearInterval(interval);
    };
  }, [status]);

  async function conectar() {
    setConectando(true);
    try {
      const resposta = await conectarWhatsapp();
      if (resposta.base64) {
        setQrCode(resposta.base64);
        setDialogAberto(true);
        setStatus("connecting");
      } else {
        toast.error("O Evolution não retornou um QR code. Tente novamente em alguns segundos.");
      }
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível iniciar a conexão.");
    } finally {
      setConectando(false);
    }
  }

  async function desconectar() {
    setDesconectando(true);
    try {
      await desconectarWhatsapp();
      setStatus("close");
      toast.success("WhatsApp desconectado.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível desconectar.");
    } finally {
      setDesconectando(false);
    }
  }

  const carregando = status === null;
  const info = carregando ? null : statusInfo[status];

  return (
    <div className="max-w-2xl rounded-2xl border border-border/70 bg-card p-6">
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <QrCode className="size-4.5" />
        </span>
        <div>
          <p className="font-heading text-lg font-medium text-foreground">Conexão com o WhatsApp</p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Conecte o número que vai enviar as mensagens automáticas escaneando o QR code pelo celular.
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between rounded-xl border border-border/70 bg-background/60 px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <span
            className={cn(
              "size-2 shrink-0 rounded-full",
              info?.dot ?? "bg-muted-foreground/40",
              info && status !== "close" && "motion-safe:animate-pulse",
            )}
          />
          <p className="text-sm font-medium text-foreground">{carregando ? "Verificando..." : info?.label}</p>
        </div>
        {status === "open" ? (
          <Button type="button" variant="outline" onClick={desconectar} disabled={desconectando}>
            {desconectando ? "Desconectando..." : "Desconectar"}
          </Button>
        ) : (
          <Button type="button" onClick={conectar} disabled={conectando || carregando}>
            {conectando ? "Gerando QR code..." : "Conectar WhatsApp"}
          </Button>
        )}
      </div>

      <Dialog open={dialogAberto} onOpenChange={setDialogAberto}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Escaneie o QR code</DialogTitle>
            <DialogDescription>
              No WhatsApp do celular, vá em Mais opções → Dispositivos conectados → Conectar dispositivo, e
              escaneie o código abaixo.
            </DialogDescription>
          </DialogHeader>
          {qrCode && (
            <div className="flex items-center justify-center rounded-xl border border-border/70 bg-white p-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- QR é um data: URI, Image do Next não otimiza isso */}
              <img src={qrCode} alt="QR code para conectar o WhatsApp" className="size-56" />
            </div>
          )}
          <p className="text-center text-xs text-muted-foreground">
            A tela atualiza sozinha quando o WhatsApp for conectado, mesmo que você feche esta janela.
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
