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

export interface Hospede {
  id: string;
  nome: string;
  telefone: string;
  email?: string;
  documento?: string;
}

export type StatusReserva = "confirmada" | "em-andamento" | "finalizada" | "cancelada";

export type StatusPagamento = "pago" | "parcial" | "pendente";

export type CanalReserva = "direto" | "booking" | "airbnb" | "whatsapp";

export interface Reserva {
  id: string;
  quartoId: string;
  hospedeId: string;
  numHospedes: number;
  checkIn: string; // ISO date (yyyy-mm-dd)
  checkOut: string; // ISO date (yyyy-mm-dd)
  valorTotal: number;
  statusPagamento: StatusPagamento;
  status: StatusReserva;
  canal: CanalReserva;
  observacoes?: string;
}
