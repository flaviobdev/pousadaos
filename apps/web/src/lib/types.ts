export type StatusQuarto = "livre" | "ocupado" | "limpeza" | "manutencao";

export type CategoriaQuarto = "Standard" | "Luxo" | "Suíte Master";

export interface Quarto {
  id: string;
  nome: string;
  categoria: CategoriaQuarto;
  capacidade: number;
  diaria: number;
  status: StatusQuarto;
  comodidades: string[];
}

export type StatusReserva = "confirmada" | "em-andamento" | "finalizada" | "cancelada";

export type CanalReserva = "direto" | "booking" | "airbnb" | "whatsapp";

export type StatusPagamento = "pago" | "parcial" | "pendente";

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
}
