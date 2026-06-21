"use client";

import { useState } from "react";
import { CircleCheck, MessageCircle } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  ApiError,
  cobrarSinalWhatsapp,
  confirmarPagamentoRestante,
  confirmarPagamentoSinal,
  definirSinalReserva,
  uploadComprovanteRestante,
  uploadComprovanteSinal,
} from "@/lib/api";
import { ComprovanteUpload } from "./comprovante-upload";
import { ComprovanteLinha } from "./comprovante-linha";
import { formatarDataDeReferencia, formatarMoedaDetalhada } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import type { FormaPagamentoSinal, Pousada, Reserva, StatusInstanciaWhatsapp } from "@/lib/types";

const rotuloFormaPagamento: Record<FormaPagamentoSinal, string> = {
  PIX: "Pix",
  DINHEIRO: "Dinheiro",
  CARTAO: "Cartão",
  TRANSFERENCIA: "Transferência",
};

type Modo = "resumo" | "confirmar-sinal" | "confirmar-restante" | "definir-sinal";

function ReservaDetalheConteudo({
  reserva,
  pousada,
  whatsappStatus,
  onAtualizado,
  onOpenChange,
}: {
  reserva: Reserva;
  pousada: Pousada | null;
  whatsappStatus: StatusInstanciaWhatsapp | null;
  onAtualizado: (reserva: Reserva) => void;
  onOpenChange: (open: boolean) => void;
}) {
  const [modo, setModo] = useState<Modo>("resumo");
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamentoSinal>("PIX");
  const [arquivoComprovante, setArquivoComprovante] = useState<File | null>(null);
  const [progressoUpload, setProgressoUpload] = useState<number | null>(null);
  const [valorSinalInput, setValorSinalInput] = useState("");
  const [prazoSinalInput, setPrazoSinalInput] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [cobrando, setCobrando] = useState(false);
  const [erro, setErro] = useState("");

  const semChavePix = !pousada?.chavePix;
  const whatsappDesconectado = whatsappStatus !== "open";

  async function confirmarSinal() {
    setErro("");
    setSalvando(true);
    try {
      if (arquivoComprovante) {
        setProgressoUpload(0);
        await uploadComprovanteSinal(reserva.id, arquivoComprovante, setProgressoUpload);
      }
      const { reserva: atualizada, aviso } = await confirmarPagamentoSinal(reserva.id, { formaPagamento });
      onAtualizado(atualizada);
      toast.success("Pagamento do sinal confirmado.");
      if (aviso) toast.warning(aviso);
      setModo("resumo");
    } catch (error) {
      setErro(error instanceof ApiError ? error.message : "Não foi possível confirmar o pagamento.");
    } finally {
      setSalvando(false);
      setProgressoUpload(null);
      setArquivoComprovante(null);
    }
  }

  async function confirmarRestante() {
    setErro("");
    setSalvando(true);
    try {
      if (arquivoComprovante) {
        setProgressoUpload(0);
        await uploadComprovanteRestante(reserva.id, arquivoComprovante, setProgressoUpload);
      }
      const { reserva: atualizada, aviso } = await confirmarPagamentoRestante(reserva.id, { formaPagamento });
      onAtualizado(atualizada);
      toast.success("Pagamento do restante confirmado.");
      if (aviso) toast.warning(aviso);
      setModo("resumo");
    } catch (error) {
      setErro(error instanceof ApiError ? error.message : "Não foi possível confirmar o pagamento.");
    } finally {
      setSalvando(false);
      setProgressoUpload(null);
      setArquivoComprovante(null);
    }
  }

  async function definirSinal() {
    setErro("");
    const valor = Number(valorSinalInput.replace(",", "."));
    if (!Number.isFinite(valor) || valor <= 0) {
      setErro("Informe um valor de sinal válido.");
      return;
    }
    if (valor > reserva.valorTotal) {
      setErro("O valor do sinal não pode ser maior que o valor total.");
      return;
    }
    setSalvando(true);
    try {
      const atualizada = await definirSinalReserva(reserva.id, {
        valorSinal: valor,
        prazoSinal: prazoSinalInput || undefined,
      });
      onAtualizado(atualizada);
      toast.success("Sinal definido para essa reserva.");
      setModo("resumo");
    } catch (error) {
      setErro(error instanceof ApiError ? error.message : "Não foi possível definir o sinal.");
    } finally {
      setSalvando(false);
    }
  }

  async function cobrarSinal() {
    setCobrando(true);
    try {
      await cobrarSinalWhatsapp(reserva.id);
      toast.success("Mensagem de cobrança enviada pelo WhatsApp.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Não foi possível enviar a mensagem.");
    } finally {
      setCobrando(false);
    }
  }

  if (modo === "confirmar-sinal" || modo === "confirmar-restante") {
    const ehSinal = modo === "confirmar-sinal";
    return (
      <>
        <DialogHeader>
          <DialogTitle>Confirmar pagamento do {ehSinal ? "sinal" : "restante"}</DialogTitle>
          <DialogDescription>
            {ehSinal ? formatarMoedaDetalhada(reserva.valorSinal ?? 0) : formatarMoedaDetalhada(reserva.valorRestante ?? 0)}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-1">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="forma-pagamento">Forma de pagamento</Label>
            <Select value={formaPagamento} onValueChange={(v) => setFormaPagamento(v as FormaPagamentoSinal)}>
              <SelectTrigger id="forma-pagamento" className="w-full">
                <SelectValue>{(value: FormaPagamentoSinal) => rotuloFormaPagamento[value]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {Object.entries(rotuloFormaPagamento).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Comprovante (opcional)</Label>
            <ComprovanteUpload
              arquivo={arquivoComprovante}
              onSelecionar={setArquivoComprovante}
              disabled={salvando}
              progresso={salvando ? progressoUpload : null}
              ajuda={
                formaPagamento === "DINHEIRO"
                  ? "Opcional para pagamento em dinheiro"
                  : "Imagem (JPG, PNG) ou PDF, até 5MB"
              }
            />
          </div>
        </div>

        {erro && <p className="text-sm text-destructive">{erro}</p>}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={salvando}
            onClick={() => {
              setModo("resumo");
              setArquivoComprovante(null);
            }}
          >
            Voltar
          </Button>
          <Button type="button" onClick={ehSinal ? confirmarSinal : confirmarRestante} disabled={salvando}>
            {salvando
              ? progressoUpload !== null
                ? "Enviando comprovante..."
                : "Confirmando..."
              : "Confirmar pagamento"}
          </Button>
        </DialogFooter>
      </>
    );
  }

  if (modo === "definir-sinal") {
    return (
      <>
        <DialogHeader>
          <DialogTitle>Definir sinal</DialogTitle>
          <DialogDescription>Valor total da reserva: {formatarMoedaDetalhada(reserva.valorTotal)}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-1">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="valor-sinal">Valor do sinal</Label>
            <Input
              id="valor-sinal"
              inputMode="decimal"
              placeholder="0,00"
              value={valorSinalInput}
              onChange={(e) => setValorSinalInput(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="prazo-sinal">Prazo para pagamento (opcional)</Label>
            <Input
              id="prazo-sinal"
              type="date"
              value={prazoSinalInput}
              onChange={(e) => setPrazoSinalInput(e.target.value)}
            />
          </div>
        </div>

        {erro && <p className="text-sm text-destructive">{erro}</p>}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setModo("resumo")}>
            Voltar
          </Button>
          <Button type="button" onClick={definirSinal} disabled={salvando}>
            {salvando ? "Salvando..." : "Definir sinal"}
          </Button>
        </DialogFooter>
      </>
    );
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{reserva.hospede}</DialogTitle>
        <DialogDescription>
          {formatarDataDeReferencia(reserva.checkIn)} a {formatarDataDeReferencia(reserva.checkOut)}
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-3 py-1">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Valor total</span>
          <span className="font-mono font-medium tabular-nums text-foreground">
            {formatarMoedaDetalhada(reserva.valorTotal)}
          </span>
        </div>

        {reserva.valorSinal === null ? (
          <div className="rounded-lg border border-dashed border-border/70 px-3.5 py-3">
            <p className="text-sm text-muted-foreground">Nenhum sinal definido para essa reserva.</p>
            <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => setModo("definir-sinal")}>
              Definir sinal
            </Button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Sinal{reserva.formaPagamentoSinal ? ` (${rotuloFormaPagamento[reserva.formaPagamentoSinal]})` : ""}</span>
              <div className="flex items-center gap-2">
                <span className="font-mono tabular-nums text-foreground">
                  {formatarMoedaDetalhada(reserva.valorSinal)}
                </span>
                {reserva.sinalPago ? (
                  <Badge variant="outline" className="border-transparent bg-status-livre text-status-livre-foreground text-xs">
                    <CircleCheck className="size-3" />
                    {reserva.dataPagamentoSinal ? `Pago em ${formatarDataDeReferencia(reserva.dataPagamentoSinal)}` : "Pago"}
                  </Badge>
                ) : reserva.sinalVencido ? (
                  <Badge variant="outline" className="border-transparent bg-destructive/10 text-destructive text-xs">
                    Sinal vencido
                  </Badge>
                ) : (
                  <Badge variant="outline" className="border-transparent bg-status-ocupado text-status-ocupado-foreground text-xs">
                    A pagar
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex justify-end">
              <ComprovanteLinha
                tipo="sinal"
                reservaId={reserva.id}
                url={reserva.comprovanteSinalUrl}
                pago={reserva.sinalPago}
                onAtualizado={onAtualizado}
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Restante</span>
              <div className="flex items-center gap-2">
                <span className="font-mono tabular-nums text-foreground">
                  {formatarMoedaDetalhada(reserva.valorRestante ?? 0)}
                </span>
                {reserva.restantePago ? (
                  <Badge variant="outline" className="border-transparent bg-status-livre text-status-livre-foreground text-xs">
                    <CircleCheck className="size-3" />
                    {reserva.dataPagamentoRestante ? `Pago em ${formatarDataDeReferencia(reserva.dataPagamentoRestante)}` : "Pago"}
                  </Badge>
                ) : (
                  <Badge variant="outline" className="border-transparent bg-muted text-muted-foreground text-xs">
                    A pagar no check-in
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex justify-end">
              <ComprovanteLinha
                tipo="restante"
                reservaId={reserva.id}
                url={reserva.comprovanteRestanteUrl}
                pago={reserva.restantePago}
                onAtualizado={onAtualizado}
              />
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-2">
              {!reserva.sinalPago && (
                <Button type="button" size="sm" onClick={() => setModo("confirmar-sinal")}>
                  Confirmar pagamento do sinal
                </Button>
              )}
              {reserva.sinalPago && !reserva.restantePago && (
                <Button type="button" size="sm" onClick={() => setModo("confirmar-restante")}>
                  Confirmar pagamento do restante
                </Button>
              )}
              {!reserva.sinalPago && (
                <Tooltip>
                  <TooltipTrigger render={<span className="inline-flex" />}>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={semChavePix || whatsappDesconectado || cobrando}
                      onClick={cobrarSinal}
                    >
                      <MessageCircle />
                      {cobrando ? "Enviando..." : "Cobrar sinal"}
                    </Button>
                  </TooltipTrigger>
                  {(semChavePix || whatsappDesconectado) && (
                    <TooltipContent>
                      {semChavePix
                        ? "Cadastre sua chave Pix em Configurações para cobrar sinal pelo WhatsApp"
                        : "Conecte o WhatsApp em Configurações para cobrar sinal"}
                    </TooltipContent>
                  )}
                </Tooltip>
              )}
            </div>
          </>
        )}
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Fechar
        </Button>
      </DialogFooter>
    </>
  );
}

export function ReservaDetalheDialog({
  open,
  onOpenChange,
  reserva,
  pousada,
  whatsappStatus,
  onAtualizado,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reserva?: Reserva;
  pousada: Pousada | null;
  whatsappStatus: StatusInstanciaWhatsapp | null;
  onAtualizado: (reserva: Reserva) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("sm:max-w-md")}>
        {open && reserva && (
          <ReservaDetalheConteudo
            key={reserva.id}
            reserva={reserva}
            pousada={pousada}
            whatsappStatus={whatsappStatus}
            onAtualizado={onAtualizado}
            onOpenChange={onOpenChange}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
