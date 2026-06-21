import { Injectable } from "@nestjs/common";
import { ReservasService } from "../reservas/reservas.service";
import { QuartosService } from "../quartos/quartos.service";
import { FinanceiroService } from "../financeiro/financeiro.service";
import { BloqueiosExternosService } from "../bloqueios-externos/bloqueios-externos.service";
import type { OrigemBloqueio } from "../generated/prisma/enums";

const TIMEZONE_POUSADA = "America/Maceio";
const HORA_PADRAO_CHECKOUT = 12;

export interface EntradaHoje {
  reservaId: string;
  hospedeNome: string;
  quartoNome: string;
  numeroHospedes: number;
  statusPagamento: string;
  horarioPrevisto: string | null;
}

export interface SaidaHoje {
  reservaId: string;
  hospedeNome: string;
  quartoNome: string;
  statusPagamento: string;
  checkoutFeito: boolean;
}

export interface QuartoParaLimpar {
  quartoId: string;
  quartoNome: string;
  motivo: "checkout_hoje" | "manutencao" | "limpeza";
}

export interface PagamentoPendenteHoje {
  reservaId: string;
  hospedeNome: string;
  valorPendente: number;
  dataLimite: string;
}

export interface HospedeEmAtrasoCheckout {
  reservaId: string;
  hospedeNome: string;
  quartoNome: string;
  horarioCheckoutPrevisto: string;
}

export interface ReservaComConflito {
  reservaId: string;
  hospedeNome: string;
  quartoNome: string;
  origemConflito: OrigemBloqueio;
}

export interface PainelHoje {
  entradasHoje: EntradaHoje[];
  saidasHoje: SaidaHoje[];
  quartosParaLimpar: QuartoParaLimpar[];
  pagamentosPendentes: PagamentoPendenteHoje[];
  preReservasVencendoHoje: never[];
  hospedesEmAtrasoCheckout: HospedeEmAtrasoCheckout[];
  quartosDisponiveisHoje: number;
  reservasComConflito: ReservaComConflito[];
}

// "Hoje" é sempre a data corrente no fuso da pousada (fixo por enquanto), não no fuso do servidor —
// evita que um servidor rodando em UTC (ou outro fuso) classifique check-ins/checkouts no dia errado.
function hojeNaPousada(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE_POUSADA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

// hourCycle "h23" evita o bug conhecido do Intl onde hour12:false retorna "24" à meia-noite em
// algumas versões de ICU — o que faria a checagem de atraso de checkout (>= 12h) disparar errado.
function horaAtualNaPousada(): number {
  return Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: TIMEZONE_POUSADA,
      hour: "numeric",
      hourCycle: "h23",
    }).format(new Date()),
  );
}

@Injectable()
export class PainelService {
  constructor(
    private readonly reservasService: ReservasService,
    private readonly quartosService: QuartosService,
    private readonly financeiroService: FinanceiroService,
    private readonly bloqueiosExternosService: BloqueiosExternosService,
  ) {}

  async hoje(pousadaId: string): Promise<PainelHoje> {
    const hoje = hojeNaPousada();

    const [quartos, reservasResult, pagamentosPendentesFinanceiro] = await Promise.all([
      this.quartosService.findAll(pousadaId),
      this.reservasService.findAll(pousadaId, {}),
      this.financeiroService.pagamentosPendentes(pousadaId),
    ]);

    const reservas = reservasResult.data;
    const quartoNomePorId = new Map(quartos.map((quarto) => [quarto.id, quarto.nome]));

    const reservasAtivas = reservas.filter(
      (reserva) => reserva.status === "confirmada" || reserva.status === "em-andamento",
    );

    const conflitos = await Promise.all(
      reservasAtivas.map((reserva) =>
        this.bloqueiosExternosService.findConflito(
          reserva.quartoId,
          new Date(reserva.checkIn),
          new Date(reserva.checkOut),
        ),
      ),
    );

    const entradasHoje: EntradaHoje[] = reservas
      .filter((reserva) => reserva.checkIn.slice(0, 10) === hoje && reserva.status !== "cancelada")
      .map((reserva) => ({
        reservaId: reserva.id,
        hospedeNome: reserva.hospede,
        quartoNome: quartoNomePorId.get(reserva.quartoId) ?? "",
        numeroHospedes: reserva.numHospedes,
        statusPagamento: reserva.statusPagamento,
        horarioPrevisto: null,
      }));

    const saidasHoje: SaidaHoje[] = reservas
      .filter((reserva) => reserva.checkOut.slice(0, 10) === hoje && reserva.status !== "cancelada")
      .map((reserva) => ({
        reservaId: reserva.id,
        hospedeNome: reserva.hospede,
        quartoNome: quartoNomePorId.get(reserva.quartoId) ?? "",
        statusPagamento: reserva.statusPagamento,
        checkoutFeito: reserva.status === "finalizada",
      }));

    const quartosParaLimpar = new Map<string, QuartoParaLimpar>();
    for (const quarto of quartos) {
      // Status do próprio quarto é a fonte de verdade direta — alguém pode ter marcado
      // "limpeza"/"manutenção" manualmente na tela de Quartos, sem nenhuma reserva envolvida.
      if (quarto.status === "manutencao") {
        quartosParaLimpar.set(quarto.id, { quartoId: quarto.id, quartoNome: quarto.nome, motivo: "manutencao" });
      } else if (quarto.status === "limpeza") {
        quartosParaLimpar.set(quarto.id, { quartoId: quarto.id, quartoNome: quarto.nome, motivo: "limpeza" });
      }
    }
    for (const reserva of reservas) {
      const ehCheckoutHoje =
        reserva.checkOut.slice(0, 10) === hoje && (reserva.status === "em-andamento" || reserva.status === "finalizada");
      if (ehCheckoutHoje && !quartosParaLimpar.has(reserva.quartoId)) {
        quartosParaLimpar.set(reserva.quartoId, {
          quartoId: reserva.quartoId,
          quartoNome: quartoNomePorId.get(reserva.quartoId) ?? "",
          motivo: "checkout_hoje",
        });
      }
    }

    const pagamentosPendentes: PagamentoPendenteHoje[] = pagamentosPendentesFinanceiro.map((pagamento) => ({
      reservaId: pagamento.id,
      hospedeNome: pagamento.hospedeNome,
      valorPendente: pagamento.valorTotal - (pagamento.valorPago ?? 0),
      dataLimite: pagamento.dataSaida,
    }));

    const horaAtual = horaAtualNaPousada();
    const hospedesEmAtrasoCheckout: HospedeEmAtrasoCheckout[] = reservas
      .filter(
        (reserva) =>
          reserva.checkOut.slice(0, 10) === hoje && reserva.status === "em-andamento" && horaAtual >= HORA_PADRAO_CHECKOUT,
      )
      .map((reserva) => ({
        reservaId: reserva.id,
        hospedeNome: reserva.hospede,
        quartoNome: quartoNomePorId.get(reserva.quartoId) ?? "",
        horarioCheckoutPrevisto: `${String(HORA_PADRAO_CHECKOUT).padStart(2, "0")}:00`,
      }));

    const quartosDisponiveisHoje = quartos.filter((quarto) => quarto.status === "livre").length;

    const reservasComConflito: ReservaComConflito[] = reservasAtivas
      .map((reserva, index) => ({ reserva, bloqueio: conflitos[index] }))
      .filter((item) => item.bloqueio !== null)
      .map(({ reserva, bloqueio }) => ({
        reservaId: reserva.id,
        hospedeNome: reserva.hospede,
        quartoNome: quartoNomePorId.get(reserva.quartoId) ?? "",
        origemConflito: bloqueio!.origem,
      }));

    return {
      entradasHoje,
      saidasHoje,
      quartosParaLimpar: Array.from(quartosParaLimpar.values()),
      pagamentosPendentes,
      preReservasVencendoHoje: [],
      hospedesEmAtrasoCheckout,
      quartosDisponiveisHoje,
      reservasComConflito,
    };
  }
}
