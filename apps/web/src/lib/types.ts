export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
}

export type RoleUsuario = "ADMIN" | "RECEPCIONISTA";

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  role: RoleUsuario;
  ativo: boolean;
  pousadaId: string;
  createdAt: string;
  updatedAt: string;
}

export type StatusQuarto = "livre" | "ocupado" | "limpeza" | "manutencao";

export type CategoriaQuarto = "Standard" | "Luxo" | "Suíte Master";

export interface Quarto {
  id: string;
  nome: string;
  categoria: CategoriaQuarto;
  capacidade: number;
  diaria: number;
  precoAltaTemporada?: number;
  status: StatusQuarto;
  comodidades: string[];
}

export type TipoTemporada = "ALTA" | "BAIXA";

export interface Temporada {
  id: string;
  nome: string;
  tipo: TipoTemporada;
  dataInicio: string; // ISO date (yyyy-mm-dd)
  dataFim: string; // ISO date (yyyy-mm-dd)
  ativa: boolean;
  createdAt: string;
}

export interface TemporadaDetectada {
  id: string;
  nome: string;
  tipo: TipoTemporada;
}

export interface PrecoEstimado {
  precoTotal: number;
  precoPorNoite: number;
  noites: number;
  temporadaDetectada?: TemporadaDetectada;
}

export interface Hospede {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  cpf: string | null;
  observacoes: string | null;
  createdAt: string;
  updatedAt: string;
}

export type StatusReserva = "confirmada" | "em-andamento" | "finalizada" | "cancelada";

export type CanalReserva = "direto" | "booking" | "airbnb" | "whatsapp";

export type StatusPagamento = "pago" | "parcial" | "pendente";

export type FormaPagamentoSinal = "PIX" | "DINHEIRO" | "CARTAO" | "TRANSFERENCIA";

export interface Reserva {
  id: string;
  quartoId: string;
  hospede: string;
  telefone: string;
  numHospedes: number;
  checkIn: string; // ISO date (yyyy-mm-dd)
  checkOut: string; // ISO date (yyyy-mm-dd)
  valorTotal: number;
  statusPagamento: StatusPagamento;
  status: StatusReserva;
  canal: CanalReserva;
  observacoes?: string;
  valorSinal: number | null;
  sinalPago: boolean;
  dataPagamentoSinal: string | null;
  comprovanteSinalUrl: string | null;
  prazoSinal: string | null; // ISO date
  valorRestante: number | null;
  restantePago: boolean;
  dataPagamentoRestante: string | null;
  comprovanteRestanteUrl: string | null;
  formaPagamentoSinal: FormaPagamentoSinal | null;
  formaPagamentoRestante: FormaPagamentoSinal | null;
  sinalVencido: boolean;
}

export interface SinalPendente {
  id: string;
  hospedeNome: string;
  quartoNome: string;
  valorSinal: number;
  prazoSinal: string | null; // ISO date
  sinalVencido: boolean;
}

export type StatusPagamentoFinanceiro = "PENDENTE" | "PAGO_PARCIAL" | "PAGO";

export type CanalReservaFinanceiro = "DIRETO" | "BOOKING" | "AIRBNB" | "WHATSAPP" | "TELEFONE" | "OUTRO";

export interface ResumoFinanceiro {
  receitaTotal: number;
  receitaPendente: number;
  totalReservasMes: number;
  ticketMedio: number;
  comparativoMesAnterior: number;
}

export interface PagamentoPendente {
  id: string;
  hospedeNome: string;
  quartoNome: string;
  valorTotal: number;
  valorPago: number | null;
  dataEntrada: string; // ISO datetime
  dataSaida: string; // ISO datetime
  pagamento: StatusPagamentoFinanceiro;
}

export interface ReceitaPorDia {
  data: string; // yyyy-mm-dd
  valor: number;
}

export interface ReceitaPorQuarto {
  quartoId: string;
  quartoNome: string;
  valor: number;
}

export interface ReceitaPorCanal {
  canal: CanalReservaFinanceiro;
  valor: number;
}

export interface RelatorioFinanceiro {
  receitaPorDia: ReceitaPorDia[];
  receitaPorQuarto: ReceitaPorQuarto[];
  receitaPorCanal: ReceitaPorCanal[];
}

export type OrigemBloqueio = "BOOKING" | "AIRBNB" | "OUTRO_CANAL" | "MANUTENCAO" | "USO_PROPRIO";

export interface BloqueioExterno {
  id: string;
  quartoId: string;
  quartoNome: string;
  pousadaId: string;
  dataInicio: string; // ISO datetime
  dataFim: string; // ISO datetime
  origem: OrigemBloqueio;
  observacao: string | null;
  criadoPor: string;
  criadoPorNome: string;
  createdAt: string;
  updatedAt: string;
}

export interface AvisoOverbooking {
  tipo: "possivel_overbooking";
  mensagem: string;
  bloqueioId: string;
}

export interface AvisoReservaExistente {
  tipo: "reserva_existente";
  mensagem: string;
  reservaId: string;
}

export interface ConflitoReserva {
  temConflito: boolean;
  bloqueio?: {
    id: string;
    origem: OrigemBloqueio;
    dataInicio: string;
    dataFim: string;
    observacao?: string;
  };
}

export type StatusInstanciaWhatsapp = "connecting" | "close" | "open";

export interface ConectarWhatsappResponse {
  pairingCode?: string;
  code?: string;
  base64?: string;
}

export type PlanoSaas = "UNICO";

export type CicloCobranca = "MENSAL" | "ANUAL";

export interface Pousada {
  id: string;
  nome: string;
  slug: string;
  email: string;
  telefone: string;
  cidade: string;
  estado: string;
  cep: string;
  endereco: string;
  whatsappNumero: string | null;
  whatsappAtivo: boolean;
  plano: PlanoSaas;
  cicloCobranca: CicloCobranca;
  chavePix: string | null;
  nomeFavorecidoPix: string | null;
}

export interface PlanoInfo extends Pousada {
  valorVigente: number;
  proximaCobranca: string; // ISO datetime
}

export interface EntradaHoje {
  reservaId: string;
  hospedeNome: string;
  quartoNome: string;
  numeroHospedes: number;
  statusPagamento: StatusPagamento;
  horarioPrevisto: string | null;
}

export interface SaidaHoje {
  reservaId: string;
  hospedeNome: string;
  quartoNome: string;
  statusPagamento: StatusPagamento;
  checkoutFeito: boolean;
}

export type MotivoLimpeza = "checkout_hoje" | "manutencao" | "limpeza";

export interface QuartoParaLimpar {
  quartoId: string;
  quartoNome: string;
  motivo: MotivoLimpeza;
}

export interface PagamentoPendenteHoje {
  reservaId: string;
  hospedeNome: string;
  valorPendente: number;
  dataLimite: string; // ISO datetime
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

export type CategoriaAcaoAuditoria = "pagamento" | "reserva" | "quarto" | "usuario" | "bloqueio_externo";

export interface LogAuditoria {
  id: string;
  pousadaId: string;
  usuarioId: string;
  usuarioNome: string;
  usuarioRole: RoleUsuario;
  acao: string;
  entidade: string;
  entidadeId: string;
  descricao: string;
  dadosAntes: Record<string, unknown> | null;
  dadosDepois: Record<string, unknown> | null;
  createdAt: string;
}
