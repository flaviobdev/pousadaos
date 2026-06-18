"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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
import { hojeISO, addDias, dataDeHoje, paraISO, diasEntre, formatarMoeda } from "@/lib/mock-data";
import type { CanalReserva, Quarto, StatusPagamento } from "@/lib/types";
import { ApiError, createReserva, getQuartos } from "@/lib/api";
import { getSessionUsuario } from "@/lib/auth";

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
  const router = useRouter();

  const [quartos, setQuartos] = useState<Quarto[]>([]);
  const [carregandoQuartos, setCarregandoQuartos] = useState(true);
  const [enviando, setEnviando] = useState(false);

  const [hospede, setHospede] = useState("");
  const [telefone, setTelefone] = useState("");
  const [numHospedes, setNumHospedes] = useState("2");
  const [quartoId, setQuartoId] = useState<string>("");
  const [checkIn, setCheckIn] = useState(hojeISO());
  const [checkOut, setCheckOut] = useState(paraISO(addDias(dataDeHoje(), 1)));
  const [canal, setCanal] = useState<CanalReserva>("direto");
  const [statusPagamento, setStatusPagamento] = useState<StatusPagamento>("pendente");
  const [valorTotal, setValorTotal] = useState("");
  const [valorEditadoManualmente, setValorEditadoManualmente] = useState(false);
  const [observacoes, setObservacoes] = useState("");
  const [erro, setErro] = useState("");

  useEffect(() => {
    getQuartos()
      .then(setQuartos)
      .catch(() => toast.error("Não foi possível carregar os quartos."))
      .finally(() => setCarregandoQuartos(false));
  }, []);

  const quartoSelecionado = quartos.find((q) => q.id === quartoId);
  const noites = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    return Math.max(0, diasEntre(checkIn, checkOut));
  }, [checkIn, checkOut]);

  const valorSugerido = quartoSelecionado ? quartoSelecionado.diaria * noites : 0;
  const valorExibido = valorEditadoManualmente ? valorTotal : String(valorSugerido || "");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");

    if (!hospede.trim()) {
      setErro("Informe o nome do hóspede.");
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

    const usuario = getSessionUsuario();
    if (!usuario) {
      setErro("Sua sessão expirou. Faça login novamente.");
      return;
    }

    setEnviando(true);
    try {
      await createReserva({
        quartoId,
        hospedeNome: hospede.trim(),
        hospedeTelefone: telefone.trim(),
        pousadaId: usuario.pousadaId,
        numHospedes: Number(numHospedes) || 1,
        checkIn,
        checkOut,
        valorTotal: Number(valorExibido) || 0,
        statusPagamento,
        status: "confirmada",
        canal,
        observacoes: observacoes.trim() || undefined,
      });

      toast.success("Reserva criada com sucesso!", {
        description: `${hospede} · ${quartoSelecionado?.nome} · ${noites} ${noites === 1 ? "noite" : "noites"}`,
      });
      router.push("/reservas");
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
            <Label htmlFor="hospede">Nome do hóspede</Label>
            <Input
              id="hospede"
              placeholder="Ex.: Maria da Silva"
              value={hospede}
              onChange={(e) => setHospede(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="telefone">Telefone / WhatsApp</Label>
            <Input
              id="telefone"
              placeholder="(00) 0 0000-0000"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
            />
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
                    const q = quartos.find((item) => item.id === value);
                    return q ? `${q.nome} — ${q.categoria} · ${formatarMoeda(q.diaria)}/noite` : "Escolha um quarto";
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {quartos.map((q) => (
                  <SelectItem key={q.id} value={q.id}>
                    {q.nome} — {q.categoria} · {formatarMoeda(q.diaria)}/noite
                  </SelectItem>
                ))}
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

          {noites > 0 && (
            <p className="-mt-2 text-sm text-muted-foreground sm:col-span-2">
              {noites} {noites === 1 ? "noite" : "noites"}
              {quartoSelecionado && ` · sugestão de valor: ${formatarMoeda(valorSugerido)}`}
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

        {erro && <p className="mt-4 text-sm text-destructive">{erro}</p>}

        <div className="mt-6 flex justify-end gap-2.5">
          <Button type="button" variant="outline" onClick={() => router.push("/reservas")}>
            Cancelar
          </Button>
          <Button type="submit" disabled={enviando}>
            {enviando ? "Salvando..." : "Confirmar reserva"}
          </Button>
        </div>
      </form>
    </div>
  );
}
