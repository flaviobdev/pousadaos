import type { CanalReserva, StatusPagamento } from "../../generated/prisma/enums";

export interface LinhaRelatorioExportacao {
  dataEntrada: Date;
  dataSaida: Date;
  noites: number;
  hospedeNome: string;
  quartoNome: string;
  canal: CanalReserva;
  valorTotal: number;
  valorPago: number | null;
  statusPagamento: StatusPagamento;
}

export interface DadosRelatorioExportacao {
  pousadaNome: string;
  pousadaSlug: string;
  pousadaCidade: string;
  pousadaEstado: string;
  periodoInicio: Date;
  periodoFim: Date;
  geradoEm: Date;
  linhas: LinhaRelatorioExportacao[];
  resumo: {
    receitaTotal: number;
    receitaPendente: number;
    totalReservas: number;
    ticketMedio: number;
  };
  totaisPorCanal: { canal: CanalReserva; valor: number }[];
  totaisPorStatusPagamento: { status: StatusPagamento; valor: number }[];
}

export const CANAL_LABEL: Record<CanalReserva, string> = {
  DIRETO: "Direto",
  BOOKING: "Booking.com",
  AIRBNB: "Airbnb",
  WHATSAPP: "WhatsApp",
  TELEFONE: "Telefone",
  OUTRO: "Outro",
};

export const STATUS_PAGAMENTO_LABEL: Record<StatusPagamento, string> = {
  PENDENTE: "Pendente",
  PAGO_PARCIAL: "Pago parcialmente",
  PAGO: "Pago",
  CANCELADO: "Cancelado",
};
