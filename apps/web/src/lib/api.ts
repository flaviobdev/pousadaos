import type { CanalReserva, Quarto, Reserva, StatusPagamento } from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    cache: "no-store",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(body?.message ?? res.statusText, res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

type ReservaApi = Omit<Reserva, "checkIn" | "checkOut"> & { checkIn: string; checkOut: string };

function mapReserva(reserva: ReservaApi): Reserva {
  return {
    ...reserva,
    checkIn: reserva.checkIn.slice(0, 10),
    checkOut: reserva.checkOut.slice(0, 10),
  };
}

export async function getQuartos(): Promise<Quarto[]> {
  return apiFetch<Quarto[]>("/api/quartos");
}

export async function getReservas(): Promise<Reserva[]> {
  const reservas = await apiFetch<ReservaApi[]>("/api/reservas");
  return reservas.map(mapReserva);
}

export interface CreateReservaInput {
  quartoId: string;
  hospedeNome: string;
  hospedeTelefone: string;
  pousadaId: string;
  numHospedes: number;
  checkIn: string;
  checkOut: string;
  valorTotal: number;
  statusPagamento: StatusPagamento;
  status: "confirmada";
  canal: CanalReserva;
  observacoes?: string;
}

export async function createReserva(input: CreateReservaInput): Promise<Reserva> {
  const reserva = await apiFetch<ReservaApi>("/api/reservas", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return mapReserva(reserva);
}
