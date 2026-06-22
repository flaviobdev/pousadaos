import { apiFetch } from "./api";
import { getPainelInternoApiToken } from "./auth-painel-interno";
import type { CicloCobranca, PaginatedResponse, Usuario } from "./types";

export type PousadaAdminStatus = "ATIVA" | "SUSPENSA" | "CANCELADA";

export interface PousadaAdmin {
  id: string;
  nome: string;
  slug: string;
  email: string;
  telefone: string;
  cidade: string;
  estado: string;
  cep: string;
  endereco: string;
  plano: "UNICO";
  cicloCobranca: CicloCobranca;
  status: PousadaAdminStatus;
  chavePix: string | null;
  nomeFavorecidoPix: string | null;
  createdAt: string;
  updatedAt: string;
  totalQuartos: number;
  reservasUltimoMes: number;
}

export interface HistoricoPousadaAdmin {
  id: string;
  acao: string;
  descricao: string;
  usuarioNome: string;
  createdAt: string;
}

export interface PousadaAdminDetalhe extends Omit<PousadaAdmin, "totalQuartos" | "reservasUltimoMes"> {
  usuarios: Usuario[];
  totalQuartos: number;
  totalReservas: number;
  totalHospedes: number;
  historico: HistoricoPousadaAdmin[];
}

export interface CriarPousadaAdminInput {
  nome: string;
  cidade: string;
  estado: string;
  email: string;
  telefone: string;
  chavePix?: string;
  cicloCobranca: CicloCobranca;
  adminNome: string;
  adminEmail: string;
}

export interface PousadaAdminCriada {
  pousada: PousadaAdmin;
  admin: Usuario;
  senhaTemporaria: string;
}

export interface EditarPousadaAdminInput {
  nome?: string;
  email?: string;
  telefone?: string;
  cidade?: string;
  estado?: string;
  cep?: string;
  endereco?: string;
  chavePix?: string;
  nomeFavorecidoPix?: string;
}

function tokenAtual() {
  return getPainelInternoApiToken();
}

export async function getPousadasAdmin(params?: {
  page?: number;
  pageSize?: number;
  busca?: string;
}): Promise<PaginatedResponse<PousadaAdmin>> {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.pageSize) query.set("pageSize", String(params.pageSize));
  if (params?.busca) query.set("busca", params.busca);
  const queryString = query.toString();
  return apiFetch<PaginatedResponse<PousadaAdmin>>(
    `/api/painel-interno/pousadas${queryString ? `?${queryString}` : ""}`,
    undefined,
    tokenAtual(),
  );
}

export async function getPousadaAdmin(id: string): Promise<PousadaAdminDetalhe> {
  return apiFetch<PousadaAdminDetalhe>(`/api/painel-interno/pousadas/${id}`, undefined, tokenAtual());
}

export async function criarPousadaAdmin(input: CriarPousadaAdminInput): Promise<PousadaAdminCriada> {
  return apiFetch<PousadaAdminCriada>(
    "/api/painel-interno/pousadas",
    { method: "POST", body: JSON.stringify(input) },
    tokenAtual(),
  );
}

export async function editarPousadaAdmin(id: string, input: EditarPousadaAdminInput): Promise<PousadaAdmin> {
  return apiFetch<PousadaAdmin>(
    `/api/painel-interno/pousadas/${id}`,
    { method: "PATCH", body: JSON.stringify(input) },
    tokenAtual(),
  );
}

export async function alterarStatusPousadaAdmin(
  id: string,
  status: PousadaAdminStatus,
): Promise<PousadaAdmin> {
  return apiFetch<PousadaAdmin>(
    `/api/painel-interno/pousadas/${id}/status`,
    { method: "PATCH", body: JSON.stringify({ status }) },
    tokenAtual(),
  );
}

export async function excluirPousadaAdmin(id: string): Promise<void> {
  await apiFetch<void>(`/api/painel-interno/pousadas/${id}`, { method: "DELETE" }, tokenAtual());
}
