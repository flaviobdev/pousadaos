"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CirclePlus, Sun, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { HospedeFormDialog } from "@/components/hospedes/hospede-form-dialog";
import { origemInfo } from "@/components/bloqueios/origem-info";
import { Switch } from "@/components/ui/switch";
import {
  hojeISO,
  addDias,
  dataDeHoje,
  paraISO,
  diasEntre,
  formatarDataCurta,
  formatarMoeda,
  formatarMoedaDetalhada,
} from "@/lib/mock-data";
import type { CanalReserva, ConflitoReserva, Hospede, PrecoEstimado, Quarto, Reserva, StatusPagamento } from "@/lib/types";
import {
  ApiError,
  checarConflitoReserva,
  createReserva,
  definirSinalReserva,
  getHospedes,
  getPrecoEstimado,
  getQuartos,
  getReservas,
} from "@/lib/api";
import { getSessionUsuario } from "@/lib/auth";

const STATUS_RESERVA_ATIVOS = new Set<Reserva["status"]>(["confirmada", "em-andamento"]);

function reservasAtivasDoQuarto(reservas: Reserva[], quartoId: string): Reserva[] {
  return reservas.filter((r) => r.quartoId === quartoId && STATUS_RESERVA_ATIVOS.has(r.status));
}

function periodosSeSobrepoe(inicioA: string, fimA: string, inicioB: string, fimB: string): boolean {
  return inicioA < fimB && inicioB < fimA;
}

const canais: { value: CanalReserva; label: string }[] = [
  { value: "direto", label: "Direto / balcão" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "booking", label: "Booking.com" },
  { value: "airbnb", label: "Airbnb" },
];

const statusPagamentos: { value: StatusPagamento; label: string }[] = [
  { value: "pendente", label: "Pendente" },
  { value: "parcial", label: "Pago parcialmente" },
  { value: "pago", label: "Pago" },
];

export default function NovaReservaPage() {
  return (
    <Suspense>
      <NovaReservaForm />
    </Suspense>
  );
}

function NovaReservaForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefil = useMemo(
    () => ({
      quartoId: searchParams.get("quartoId") ?? "",
      checkIn: searchParams.get("checkIn"),
      checkOut: searchParams.get("checkOut"),
    }),
    [searchParams],
  );

  const [quartos, setQuartos] = useState<Quarto[]>([]);
  const [carregandoQuartos, setCarregandoQuartos] = useState(true);
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [hospedes, setHospedes] = useState<Hospede[]>([]);
  const [carregandoHospedes, setCarregandoHospedes] = useState(true);
  const [dialogHospedeAberto, setDialogHospedeAberto] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const [hospedeId, setHospedeId] = useState("");
  const [numHospedes, setNumHospedes] = useState("2");
  const [quartoId, setQuartoId] = useState<string>(prefil.quartoId);
  const [checkIn, setCheckIn] = useState(prefil.checkIn ?? hojeISO());
  const [checkOut, setCheckOut] = useState(prefil.checkOut ?? paraISO(addDias(dataDeHoje(), 1)));
  const [canal, setCanal] = useState<CanalReserva>("direto");
  const [statusPagamento, setStatusPagamento] = useState<StatusPagamento>("pendente");
  const [valorTotal, setValorTotal] = useState("");
  const [valorEditadoManualmente, setValorEditadoManualmente] = useState(false);
  const [observacoes, setObservacoes] = useState("");
  const [cobrarSinal, setCobrarSinal] = useState(false);
  const [valorSinal, setValorSinal] = useState("");
  const [prazoSinal, setPrazoSinal] = useState("");
  const [erro, setErro] = useState("");
  const [conflitoExterno, setConflitoExterno] = useState<{ chave: string; resultado: ConflitoReserva } | null>(null);
  const [precoEstimado, setPrecoEstimado] = useState<{ chave: string; resultado: PrecoEstimado } | null>(null);

  useEffect(() => {
    getQuartos()
      .then(setQuartos)
      .catch(() => toast.error("Não foi possível carregar os quartos."))
      .finally(() => setCarregandoQuartos(false));
    getReservas()
      .then((resposta) => setReservas(resposta.data))
      .catch(() => toast.error("Não foi possível carregar as reservas existentes."));
  }, []);

  useEffect(() => {
    getHospedes()
      .then((resposta) => setHospedes(resposta.data))
      .catch(() => toast.error("Não foi possível carregar os hóspedes."))
      .finally(() => setCarregandoHospedes(false));
  }, []);

  const chaveConflito = `${quartoId}|${checkIn}|${checkOut}`;

  useEffect(() => {
    if (!quartoId || !checkIn || !checkOut || checkOut <= checkIn) return;

    let cancelado = false;
    const chave = `${quartoId}|${checkIn}|${checkOut}`;
    const timeoutId = setTimeout(() => {
      checarConflitoReserva(quartoId, checkIn, checkOut)
        .then((resultado) => {
          if (!cancelado) setConflitoExterno({ chave, resultado });
        })
        .catch(() => {});
    }, 300);

    return () => {
      cancelado = true;
      clearTimeout(timeoutId);
    };
  }, [quartoId, checkIn, checkOut]);

  const conflitoExternoAtual = conflitoExterno?.chave === chaveConflito ? conflitoExterno.resultado : null;

  // Mesmo padrão de debounce do checar-conflito acima — busca o preço calculado pela tarifa de
  // temporada vigente sem travar o formulário; enquanto não responde, cai no fallback síncrono
  // (diaria * noites) calculado mais abaixo em valorSugerido.
  useEffect(() => {
    if (!quartoId || !checkIn || !checkOut || checkOut <= checkIn) return;

    let cancelado = false;
    const chave = `${quartoId}|${checkIn}|${checkOut}`;
    const timeoutId = setTimeout(() => {
      getPrecoEstimado(quartoId, checkIn, checkOut)
        .then((resultado) => {
          if (!cancelado) setPrecoEstimado({ chave, resultado });
        })
        .catch(() => {});
    }, 300);

    return () => {
      cancelado = true;
      clearTimeout(timeoutId);
    };
  }, [quartoId, checkIn, checkOut]);

  const precoEstimadoAtual = precoEstimado?.chave === chaveConflito ? precoEstimado.resultado : null;

  // "manutencao" não tem data de volta prevista — fica fora. "ocupado"/"limpeza" são estados do
  // momento, não impedem reservar o quarto para outras datas (isso é checado por período abaixo).
  const quartosDisponiveis = quartos.filter((q) => q.status !== "manutencao");
  const quartoSelecionado = quartosDisponiveis.find((q) => q.id === quartoId);
  const hospedeSelecionado = hospedes.find((h) => h.id === hospedeId);
  const noites = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    return Math.max(0, diasEntre(checkIn, checkOut));
  }, [checkIn, checkOut]);

  function infoOcupacaoDoQuarto(quartoId: string): string | null {
    const hoje = hojeISO();
    const proxima = reservasAtivasDoQuarto(reservas, quartoId)
      .filter((r) => r.checkOut > hoje)
      .sort((a, b) => a.checkIn.localeCompare(b.checkIn))[0];
    if (!proxima) return null;
    return proxima.checkIn <= hoje
      ? `ocupado até ${formatarDataCurta(proxima.checkOut)}`
      : `reservado a partir de ${formatarDataCurta(proxima.checkIn)}`;
  }

  function reservaConflitante(quartoId: string): Reserva | undefined {
    if (!checkIn || !checkOut) return undefined;
    return reservasAtivasDoQuarto(reservas, quartoId).find((r) =>
      periodosSeSobrepoe(checkIn, checkOut, r.checkIn, r.checkOut),
    );
  }

  const conflitoAtual = quartoId ? reservaConflitante(quartoId) : undefined;
  const valorSugerido = precoEstimadoAtual
    ? precoEstimadoAtual.precoTotal
    : quartoSelecionado
      ? quartoSelecionado.diaria * noites
      : 0;
  const valorExibido = valorEditadoManualmente ? valorTotal : String(valorSugerido || "");
  const valorSinalNum = Number(valorSinal.replace(",", ".")) || 0;
  const valorRestanteCalculado = Math.max(0, (Number(valorExibido) || 0) - valorSinalNum);

  function handleHospedeCriado(novoHospede: Hospede) {
    setHospedes((atual) => [...atual, novoHospede].sort((a, b) => a.nome.localeCompare(b.nome)));
    setHospedeId(novoHospede.id);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");

    if (!hospedeId) {
      setErro("Escolha um hóspede ou cadastre um novo.");
      return;
    }
    if (!quartoId) {
      setErro("Escolha um quarto.");
      return;
    }
    if (noites <= 0) {
      setErro("A data de saída precisa ser depois da data de entrada.");
      return;
    }

    const conflito = reservaConflitante(quartoId);
    if (conflito) {
      setErro(
        `Esse quarto já está reservado entre ${formatarDataCurta(conflito.checkIn)} e ${formatarDataCurta(conflito.checkOut)}. Escolha outro período ou outro quarto.`,
      );
      return;
    }

    const usuario = getSessionUsuario();
    if (!usuario) {
      setErro("Sua sessão expirou. Faça login novamente.");
      return;
    }

    const valorTotalNum = Number(valorExibido) || 0;
    if (cobrarSinal && (valorSinalNum <= 0 || valorSinalNum > valorTotalNum)) {
      setErro("O valor do sinal deve ser maior que zero e não pode passar do valor total.");
      return;
    }

    setEnviando(true);
    try {
      const reservaCriada = await createReserva({
        quartoId,
        hospedeId,
        pousadaId: usuario.pousadaId,
        numHospedes: Number(numHospedes) || 1,
        checkIn,
        checkOut,
        valorTotal: valorTotalNum,
        statusPagamento,
        status: "confirmada",
        canal,
        observacoes: observacoes.trim() || undefined,
      });

      if (cobrarSinal) {
        try {
          await definirSinalReserva(reservaCriada.id, {
            valorSinal: valorSinalNum,
            prazoSinal: prazoSinal || undefined,
          });
        } catch {
          toast.warning("Reserva criada, mas não foi possível registrar o sinal. Defina-o na lista de reservas.");
        }
      }

      toast.success("Reserva criada com sucesso!", {
        description: `${hospedeSelecionado?.nome} · ${quartoSelecionado?.nome} · ${noites} ${noites === 1 ? "noite" : "noites"}`,
      });
      if (reservaCriada.aviso) {
        toast.warning("Atenção: possível overbooking", { description: reservaCriada.aviso.mensagem });
      }
      router.push("/app/reservas");
    } catch (error) {
      setErro(error instanceof ApiError ? error.message : "Não foi possível criar a reserva.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Nova reserva"
        description="Preencha os dados rápidos para reservar um quarto."
      />

      <form onSubmit={handleSubmit} className="max-w-2xl rounded-2xl border border-border/70 bg-card p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="hospede">Hóspede</Label>
            <div className="flex items-center gap-2">
              <Select value={hospedeId} onValueChange={(v) => setHospedeId(v ?? "")} disabled={carregandoHospedes}>
                <SelectTrigger id="hospede" className="w-full">
                  <SelectValue
                    placeholder={carregandoHospedes ? "Carregando hóspedes..." : "Escolha um hóspede"}
                  >
                    {(value: string | null) => {
                      const h = hospedes.find((item) => item.id === value);
                      return h ? `${h.nome} · ${h.telefone}` : "Escolha um hóspede";
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {hospedes.map((h) => (
                    <SelectItem key={h.id} value={h.id}>
                      {h.nome} · {h.telefone}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                type="button"
                variant="outline"
                className="shrink-0"
                onClick={() => setDialogHospedeAberto(true)}
              >
                <CirclePlus />
                Novo hóspede
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="numHospedes">Número de hóspedes</Label>
            <Input
              id="numHospedes"
              type="number"
              min={1}
              value={numHospedes}
              onChange={(e) => setNumHospedes(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="quarto">Quarto</Label>
            <Select value={quartoId} onValueChange={(v) => setQuartoId(v ?? "")} disabled={carregandoQuartos}>
              <SelectTrigger id="quarto" className="w-full">
                <SelectValue placeholder={carregandoQuartos ? "Carregando quartos..." : "Escolha um quarto"}>
                  {(value: string | null) => {
                    const q = quartosDisponiveis.find((item) => item.id === value);
                    return q ? `${q.nome} — ${q.categoria} · ${formatarMoeda(q.diaria)}/noite` : "Escolha um quarto";
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {quartosDisponiveis.map((q) => {
                  const infoOcupacao = infoOcupacaoDoQuarto(q.id);
                  return (
                    <SelectItem key={q.id} value={q.id}>
                      {q.nome} — {q.categoria} · {formatarMoeda(q.diaria)}/noite
                      {infoOcupacao && <span className="text-muted-foreground"> · {infoOcupacao}</span>}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="checkIn">Entrada</Label>
            <Input
              id="checkIn"
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="checkOut">Saída</Label>
            <Input
              id="checkOut"
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
            />
          </div>

          {noites > 0 && quartoSelecionado && precoEstimadoAtual?.temporadaDetectada?.tipo === "ALTA" && (
            <div className="-mt-2 flex items-center gap-1.5 rounded-lg bg-secondary px-3 py-2 text-sm text-secondary-foreground sm:col-span-2">
              <Sun className="size-4 shrink-0" />
              <span>
                Alta temporada · {formatarMoedaDetalhada(precoEstimadoAtual.precoPorNoite)}/noite · Total:{" "}
                {formatarMoedaDetalhada(precoEstimadoAtual.precoTotal)} ({noites} {noites === 1 ? "noite" : "noites"})
              </span>
            </div>
          )}

          {noites > 0 && !(quartoSelecionado && precoEstimadoAtual?.temporadaDetectada?.tipo === "ALTA") && (
            <p className="-mt-2 text-sm text-muted-foreground sm:col-span-2">
              {noites} {noites === 1 ? "noite" : "noites"}
              {quartoSelecionado && ` · sugestão de valor: ${formatarMoeda(valorSugerido)}`}
            </p>
          )}

          {conflitoAtual && (
            <p className="-mt-2 text-sm text-destructive sm:col-span-2">
              Esse quarto já está reservado de {formatarDataCurta(conflitoAtual.checkIn)} a{" "}
              {formatarDataCurta(conflitoAtual.checkOut)} — escolha outro período ou outro quarto.
            </p>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="canal">Canal da reserva</Label>
            <Select value={canal} onValueChange={(v) => setCanal(v as CanalReserva)}>
              <SelectTrigger id="canal" className="w-full">
                <SelectValue>
                  {(value: CanalReserva) => canais.find((c) => c.value === value)?.label}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {canais.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="statusPagamento">Pagamento</Label>
            <Select
              value={statusPagamento}
              onValueChange={(v) => setStatusPagamento(v as StatusPagamento)}
            >
              <SelectTrigger id="statusPagamento" className="w-full">
                <SelectValue>
                  {(value: StatusPagamento) => statusPagamentos.find((s) => s.value === value)?.label}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {statusPagamentos.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="valorTotal">Valor total (R$)</Label>
            <Input
              id="valorTotal"
              type="number"
              min={0}
              placeholder="0"
              value={valorExibido}
              onChange={(e) => {
                setValorEditadoManualmente(true);
                setValorTotal(e.target.value);
              }}
            />
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-border/70 bg-muted/30 p-4 sm:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-foreground">Cobrar sinal nessa reserva?</p>
                <p className="text-xs text-muted-foreground">
                  Defina um valor de entrada (geralmente via Pix) para garantir a reserva.
                </p>
              </div>
              <Switch checked={cobrarSinal} onCheckedChange={setCobrarSinal} />
            </div>

            {cobrarSinal && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="valorSinal">Valor do sinal (R$)</Label>
                  <Input
                    id="valorSinal"
                    type="number"
                    min={0}
                    placeholder="0,00"
                    value={valorSinal}
                    onChange={(e) => setValorSinal(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="prazoSinal">Prazo para pagamento</Label>
                  <Input
                    id="prazoSinal"
                    type="date"
                    value={prazoSinal}
                    onChange={(e) => setPrazoSinal(e.target.value)}
                  />
                </div>
                <p className="text-sm text-muted-foreground sm:col-span-2">
                  Restante a pagar no check-in: <strong>{formatarMoeda(valorRestanteCalculado)}</strong>
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="observacoes">Observações (opcional)</Label>
            <Textarea
              id="observacoes"
              placeholder="Ex.: chegada tarde da noite, berço extra, etc."
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
            />
          </div>
        </div>

        {conflitoExternoAtual?.temConflito && conflitoExternoAtual.bloqueio && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-status-ocupado-foreground/30 bg-status-ocupado/25 px-3.5 py-3 text-sm text-status-ocupado-foreground">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
            <p>
              <strong>Atenção:</strong> esse quarto já está bloqueado para essas datas (origem:{" "}
              {origemInfo[conflitoExternoAtual.bloqueio.origem].label}). Confirme se ainda está disponível antes de
              prosseguir.
            </p>
          </div>
        )}

        {erro && <p className="mt-4 text-sm text-destructive">{erro}</p>}

        <div className="mt-6 flex justify-end gap-2.5">
          <Button type="button" variant="outline" onClick={() => router.push("/app/reservas")}>
            Cancelar
          </Button>
          <Button type="submit" disabled={enviando}>
            {enviando ? "Salvando..." : "Confirmar reserva"}
          </Button>
        </div>
      </form>

      <HospedeFormDialog
        open={dialogHospedeAberto}
        onOpenChange={setDialogHospedeAberto}
        onSalvo={handleHospedeCriado}
      />
    </div>
  );
}
