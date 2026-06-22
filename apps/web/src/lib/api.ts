import type {
  AvisoOverbooking,
  AvisoReservaExistente,
  BloqueioExterno,
  CanalReserva,
  CategoriaAcaoAuditoria,
  CategoriaQuarto,
  CicloCobranca,
  ConectarWhatsappResponse,
  ConflitoReserva,
  FormaPagamentoSinal,
  Hospede,
  LogAuditoria,
  OrigemBloqueio,
  PagamentoPendente,
  PaginatedResponse,
  PainelHoje,
  Pousada,
  PlanoInfo,
  Quarto,
  RelatorioFinanceiro,
  Reserva,
  ResumoFinanceiro,
  RoleUsuario,
  SinalPendente,
  StatusInstanciaWhatsapp,
  StatusPagamento,
  StatusPagamentoFinanceiro,
  StatusQuarto,
  Temporada,
  TemporadaDetectada,
  TipoTemporada,
  PrecoEstimado,
  Usuario,
} from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export const TOKEN_COOKIE = "pousadaos_token";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function safeJsonParse(text: string): { message?: string } | null {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function getToken(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${TOKEN_COOKIE}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export async function apiFetch<T>(path: string, init?: RequestInit, tokenOverride?: string | null): Promise<T> {
  const token = tokenOverride ?? getToken();
  const res = await fetch(`${API_BASE_URL}${path}`, {
    cache: "no-store",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    const body = text ? safeJsonParse(text) : null;
    throw new ApiError(body?.message ?? res.statusText, res.status);
  }

  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

type ReservaApi = Omit<Reserva, "checkIn" | "checkOut"> & { checkIn: string; checkOut: string };

function mapReserva<T extends ReservaApi>(reserva: T): Omit<T, "checkIn" | "checkOut"> & { checkIn: string; checkOut: string } {
  return {
    ...reserva,
    checkIn: reserva.checkIn.slice(0, 10),
    checkOut: reserva.checkOut.slice(0, 10),
  };
}

export async function getPainelHoje(): Promise<PainelHoje> {
  return apiFetch<PainelHoje>("/api/painel/hoje");
}

export async function getQuartos(token?: string | null): Promise<Quarto[]> {
  return apiFetch<Quarto[]>("/api/quartos", undefined, token);
}

const CATEGORIA_PARA_API: Record<CategoriaQuarto, string> = {
  Standard: "STANDARD",
  Luxo: "LUXO",
  "Suíte Master": "SUITE_MASTER",
};

const STATUS_PARA_API: Record<StatusQuarto, string> = {
  livre: "LIVRE",
  ocupado: "OCUPADO",
  limpeza: "LIMPEZA",
  manutencao: "MANUTENCAO",
};

export interface QuartoInput {
  nome: string;
  categoria: CategoriaQuarto;
  capacidade: number;
  diaria: number;
  // null limpa o preço de alta temporada (volta a usar o da baixa); ausente = não muda.
  precoAltaTemporada?: number | null;
  status: StatusQuarto;
  comodidades: string[];
  pousadaId: string;
}

function paraApiQuarto(input: Partial<QuartoInput>) {
  const body: Record<string, unknown> = {};
  if (input.nome !== undefined) body.nome = input.nome;
  if (input.categoria !== undefined) body.categoria = CATEGORIA_PARA_API[input.categoria];
  if (input.capacidade !== undefined) body.capacidade = input.capacidade;
  if (input.diaria !== undefined) body.diaria = input.diaria;
  if ("precoAltaTemporada" in input) body.precoAltaTemporada = input.precoAltaTemporada;
  if (input.status !== undefined) body.status = STATUS_PARA_API[input.status];
  if (input.comodidades !== undefined) body.comodidades = input.comodidades;
  if (input.pousadaId !== undefined) body.pousadaId = input.pousadaId;
  return body;
}

export async function createQuarto(input: QuartoInput): Promise<Quarto> {
  return apiFetch<Quarto>("/api/quartos", {
    method: "POST",
    body: JSON.stringify(paraApiQuarto(input)),
  });
}

export async function updateQuarto(id: string, input: Partial<QuartoInput>): Promise<Quarto> {
  return apiFetch<Quarto>(`/api/quartos/${id}`, {
    method: "PUT",
    body: JSON.stringify(paraApiQuarto(input)),
  });
}

export async function deleteQuarto(id: string): Promise<void> {
  return apiFetch<void>(`/api/quartos/${id}`, { method: "DELETE" });
}

export interface PaginacaoParams {
  limit?: number;
  offset?: number;
}

function paraQueryString(params?: PaginacaoParams): string {
  if (!params) return "";
  const query = new URLSearchParams();
  if (params.limit !== undefined) query.set("limit", String(params.limit));
  if (params.offset !== undefined) query.set("offset", String(params.offset));
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

export async function getReservas(
  token?: string | null,
  params?: PaginacaoParams,
): Promise<PaginatedResponse<Reserva>> {
  const resposta = await apiFetch<PaginatedResponse<ReservaApi>>(
    `/api/reservas${paraQueryString(params)}`,
    undefined,
    token,
  );
  return { ...resposta, data: resposta.data.map(mapReserva) };
}

export async function getReserva(id: string): Promise<Reserva> {
  const reserva = await apiFetch<ReservaApi>(`/api/reservas/${id}`);
  return mapReserva(reserva);
}

export interface CreateReservaInput {
  quartoId: string;
  hospedeId: string;
  pousadaId: string;
  numHospedes: number;
  checkIn: string;
  checkOut: string;
  // Vazio/ausente = backend calcula pela tarifa de temporada vigente (ver getPrecoEstimado).
  valorTotal?: number;
  statusPagamento: StatusPagamento;
  status: "confirmada";
  canal: CanalReserva;
  observacoes?: string;
}

export interface ReservaCriada extends Reserva {
  aviso?: AvisoOverbooking;
  precoCalculado?: number;
  temporada?: TemporadaDetectada;
}

export async function createReserva(input: CreateReservaInput): Promise<ReservaCriada> {
  const reserva = await apiFetch<
    ReservaApi & { aviso?: AvisoOverbooking; precoCalculado?: number; temporada?: TemporadaDetectada }
  >("/api/reservas", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return mapReserva(reserva);
}

export async function checarConflitoReserva(
  quartoId: string,
  dataInicio: string,
  dataFim: string,
): Promise<ConflitoReserva> {
  const query = new URLSearchParams({ quartoId, dataInicio, dataFim });
  return apiFetch<ConflitoReserva>(`/api/reservas/checar-conflito?${query.toString()}`);
}

export interface DefinirSinalInput {
  valorSinal: number;
  prazoSinal?: string;
}

export async function definirSinalReserva(id: string, input: DefinirSinalInput): Promise<Reserva> {
  const reserva = await apiFetch<ReservaApi>(`/api/reservas/${id}/sinal`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  return mapReserva(reserva);
}

export interface ConfirmarPagamentoSinalInput {
  formaPagamento: FormaPagamentoSinal;
  comprovanteUrl?: string;
}

export interface ConfirmacaoPagamento {
  reserva: Reserva;
  aviso?: string;
}

export async function confirmarPagamentoSinal(
  id: string,
  input: ConfirmarPagamentoSinalInput,
): Promise<ConfirmacaoPagamento> {
  const resposta = await apiFetch<{ reserva: ReservaApi; aviso?: string }>(
    `/api/reservas/${id}/sinal/confirmar-pagamento`,
    { method: "PATCH", body: JSON.stringify(input) },
  );
  return { reserva: mapReserva(resposta.reserva), aviso: resposta.aviso };
}

export async function confirmarPagamentoRestante(
  id: string,
  input: { formaPagamento: FormaPagamentoSinal },
): Promise<ConfirmacaoPagamento> {
  const resposta = await apiFetch<{ reserva: ReservaApi; aviso?: string }>(
    `/api/reservas/${id}/restante/confirmar-pagamento`,
    { method: "PATCH", body: JSON.stringify(input) },
  );
  return { reserva: mapReserva(resposta.reserva), aviso: resposta.aviso };
}

export async function getSinaisPendentes(): Promise<SinalPendente[]> {
  return apiFetch<SinalPendente[]>("/api/reservas/sinais-pendentes");
}

export async function cobrarSinalWhatsapp(id: string): Promise<{ enviado: boolean }> {
  return apiFetch<{ enviado: boolean }>(`/api/reservas/${id}/sinal/cobrar`, { method: "POST" });
}

// Upload via XMLHttpRequest (não fetch) porque é a única API com evento de progresso de envio
// (xhr.upload.onprogress) — necessário pra mostrar a barra de progresso durante o upload.
function uploadComArquivo(path: string, arquivo: File, onProgresso?: (percentual: number) => void): Promise<ReservaApi> {
  return new Promise((resolve, reject) => {
    const token = getToken();
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE_URL}${path}`);
    if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);

    xhr.upload.onprogress = (evento) => {
      if (evento.lengthComputable) onProgresso?.(Math.round((evento.loaded / evento.total) * 100));
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(xhr.responseText ? JSON.parse(xhr.responseText) : undefined);
        return;
      }
      const body = safeJsonParse(xhr.responseText);
      reject(new ApiError(body?.message ?? xhr.statusText, xhr.status));
    };
    xhr.onerror = () => reject(new ApiError("Falha de conexão ao enviar o arquivo", 0));

    const formData = new FormData();
    formData.append("arquivo", arquivo);
    xhr.send(formData);
  });
}

export async function uploadComprovanteSinal(
  id: string,
  arquivo: File,
  onProgresso?: (percentual: number) => void,
): Promise<Reserva> {
  const reserva = await uploadComArquivo(`/api/reservas/${id}/sinal/comprovante`, arquivo, onProgresso);
  return mapReserva(reserva);
}

export async function uploadComprovanteRestante(
  id: string,
  arquivo: File,
  onProgresso?: (percentual: number) => void,
): Promise<Reserva> {
  const reserva = await uploadComArquivo(`/api/reservas/${id}/restante/comprovante`, arquivo, onProgresso);
  return mapReserva(reserva);
}

export async function removerComprovanteSinal(id: string): Promise<Reserva> {
  const reserva = await apiFetch<ReservaApi>(`/api/reservas/${id}/sinal/comprovante`, { method: "DELETE" });
  return mapReserva(reserva);
}

export async function removerComprovanteRestante(id: string): Promise<Reserva> {
  const reserva = await apiFetch<ReservaApi>(`/api/reservas/${id}/restante/comprovante`, { method: "DELETE" });
  return mapReserva(reserva);
}

export interface BloqueioExternoInput {
  quartoId: string;
  dataInicio: string;
  dataFim: string;
  origem: OrigemBloqueio;
  observacao?: string;
}

export interface BloqueioFiltros {
  quartoId?: string;
  dataInicio?: string;
  dataFim?: string;
}

function paraBloqueioQueryString(filtros?: BloqueioFiltros): string {
  if (!filtros) return "";
  const query = new URLSearchParams();
  if (filtros.quartoId) query.set("quartoId", filtros.quartoId);
  if (filtros.dataInicio) query.set("dataInicio", filtros.dataInicio);
  if (filtros.dataFim) query.set("dataFim", filtros.dataFim);
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

export async function getBloqueiosExternos(
  filtros?: BloqueioFiltros,
  token?: string | null,
): Promise<BloqueioExterno[]> {
  return apiFetch<BloqueioExterno[]>(`/api/bloqueios-externos${paraBloqueioQueryString(filtros)}`, undefined, token);
}

export async function createBloqueioExterno(
  input: BloqueioExternoInput,
): Promise<BloqueioExterno & { aviso?: AvisoReservaExistente }> {
  return apiFetch<BloqueioExterno & { aviso?: AvisoReservaExistente }>("/api/bloqueios-externos", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function deleteBloqueioExterno(id: string): Promise<void> {
  await apiFetch(`/api/bloqueios-externos/${id}`, { method: "DELETE" });
}

export async function getUsuarios(params?: PaginacaoParams): Promise<PaginatedResponse<Usuario>> {
  return apiFetch<PaginatedResponse<Usuario>>(`/api/usuarios${paraQueryString(params)}`);
}

export interface AuditoriaFiltros extends PaginacaoParams {
  usuarioId?: string;
  acao?: string;
  categoria?: CategoriaAcaoAuditoria;
  dataInicio?: string;
  dataFim?: string;
}

function paraAuditoriaQueryString(filtros?: AuditoriaFiltros): string {
  if (!filtros) return "";
  const query = new URLSearchParams();
  if (filtros.limit !== undefined) query.set("limit", String(filtros.limit));
  if (filtros.offset !== undefined) query.set("offset", String(filtros.offset));
  if (filtros.usuarioId) query.set("usuarioId", filtros.usuarioId);
  if (filtros.acao) query.set("acao", filtros.acao);
  if (filtros.categoria) query.set("categoria", filtros.categoria);
  if (filtros.dataInicio) query.set("dataInicio", filtros.dataInicio);
  if (filtros.dataFim) query.set("dataFim", filtros.dataFim);
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

export async function getAuditoria(filtros?: AuditoriaFiltros): Promise<PaginatedResponse<LogAuditoria>> {
  return apiFetch<PaginatedResponse<LogAuditoria>>(`/api/auditoria${paraAuditoriaQueryString(filtros)}`);
}

export interface TemporadaInput {
  nome: string;
  tipo: TipoTemporada;
  dataInicio: string;
  dataFim: string;
}

export async function getTemporadas(): Promise<Temporada[]> {
  return apiFetch<Temporada[]>("/api/temporadas");
}

export async function criarTemporada(input: TemporadaInput): Promise<Temporada> {
  return apiFetch<Temporada>("/api/temporadas", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function atualizarTemporada(
  id: string,
  input: Partial<TemporadaInput> & { ativa?: boolean },
): Promise<Temporada> {
  return apiFetch<Temporada>(`/api/temporadas/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export async function removerTemporada(id: string): Promise<void> {
  return apiFetch<void>(`/api/temporadas/${id}`, { method: "DELETE" });
}

export async function getPrecoEstimado(
  quartoId: string,
  dataInicio: string,
  dataFim: string,
): Promise<PrecoEstimado> {
  const query = new URLSearchParams({ quartoId, dataInicio, dataFim });
  return apiFetch<PrecoEstimado>(`/api/reservas/preco-estimado?${query.toString()}`);
}

export interface CreateUsuarioInput {
  nome: string;
  email: string;
  role: RoleUsuario;
}

export interface UsuarioCriado extends Usuario {
  senhaTemporaria: string;
}

export async function createUsuario(input: CreateUsuarioInput): Promise<UsuarioCriado> {
  return apiFetch<UsuarioCriado>("/api/usuarios", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateUsuario(id: string, input: Partial<CreateUsuarioInput>): Promise<Usuario> {
  return apiFetch<Usuario>(`/api/usuarios/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export async function desativarUsuario(id: string): Promise<Usuario> {
  return apiFetch<Usuario>(`/api/usuarios/${id}/desativar`, { method: "PATCH" });
}

export async function reativarUsuario(id: string): Promise<Usuario> {
  return apiFetch<Usuario>(`/api/usuarios/${id}/reativar`, { method: "PATCH" });
}

export async function resetarSenhaUsuario(id: string, novaSenha: string): Promise<Usuario> {
  return apiFetch<Usuario>(`/api/usuarios/${id}/senha`, {
    method: "PATCH",
    body: JSON.stringify({ novaSenha }),
  });
}

export async function getPousada(): Promise<Pousada> {
  return apiFetch<Pousada>("/api/pousadas/me");
}

export interface UpdatePousadaInput {
  nome: string;
  email: string;
  telefone: string;
  cidade: string;
  estado: string;
  cep: string;
  endereco: string;
  chavePix?: string;
  nomeFavorecidoPix?: string;
}

export async function updatePousada(input: UpdatePousadaInput): Promise<Pousada> {
  return apiFetch<Pousada>("/api/pousadas/me", {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export interface UpdateWhatsappInput {
  whatsappNumero?: string;
  whatsappAtivo: boolean;
}

export async function updateWhatsapp(input: UpdateWhatsappInput): Promise<Pousada> {
  return apiFetch<Pousada>("/api/pousadas/me/whatsapp", {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export async function getPlano(): Promise<PlanoInfo> {
  return apiFetch<PlanoInfo>("/api/pousadas/me/plano");
}

export async function updatePlano(cicloCobranca: CicloCobranca): Promise<PlanoInfo> {
  return apiFetch<PlanoInfo>("/api/pousadas/me/plano", {
    method: "PATCH",
    body: JSON.stringify({ cicloCobranca }),
  });
}

export async function getResumoFinanceiro(): Promise<ResumoFinanceiro> {
  return apiFetch<ResumoFinanceiro>("/api/financeiro/resumo");
}

export async function getPagamentosPendentes(): Promise<PagamentoPendente[]> {
  return apiFetch<PagamentoPendente[]>("/api/financeiro/pagamentos-pendentes");
}

export async function getRelatorioFinanceiro(inicio: string, fim: string): Promise<RelatorioFinanceiro> {
  return apiFetch<RelatorioFinanceiro>(`/api/financeiro/relatorio?inicio=${inicio}&fim=${fim}`);
}

export type FormatoRelatorio = "pdf" | "xlsx" | "csv";

export async function exportarRelatorioFinanceiro(
  formato: FormatoRelatorio,
  inicio: string,
  fim: string,
): Promise<void> {
  const token = getToken();
  const query = new URLSearchParams({ inicio, fim, formato });
  const res = await fetch(`${API_BASE_URL}/api/financeiro/relatorio/exportar?${query.toString()}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    const body = text ? safeJsonParse(text) : null;
    throw new ApiError(body?.message ?? res.statusText, res.status);
  }

  const blob = await res.blob();
  const disposition = res.headers.get("Content-Disposition") ?? "";
  const nomeArquivo = disposition.match(/filename="([^"]+)"/)?.[1] ?? `relatorio-financeiro.${formato}`;

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nomeArquivo;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface EditarValorInput {
  valorTotal: number;
  motivo?: string;
}

export async function editarValorReserva(id: string, input: EditarValorInput): Promise<void> {
  await apiFetch(`/api/financeiro/reservas/${id}/valor`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export interface AtualizarPagamentoInput {
  pagamento: StatusPagamentoFinanceiro;
  valorPago?: number;
}

export async function atualizarPagamentoReserva(id: string, input: AtualizarPagamentoInput): Promise<void> {
  await apiFetch(`/api/financeiro/reservas/${id}/pagamento`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export async function getWhatsappStatus(): Promise<StatusInstanciaWhatsapp> {
  const { status } = await apiFetch<{ status: StatusInstanciaWhatsapp }>("/api/whatsapp/status");
  return status;
}

export async function conectarWhatsapp(): Promise<ConectarWhatsappResponse> {
  return apiFetch<ConectarWhatsappResponse>("/api/whatsapp/connect", { method: "POST" });
}

export async function desconectarWhatsapp(): Promise<void> {
  await apiFetch("/api/whatsapp/disconnect", { method: "POST" });
}

export async function getHospedes(params?: PaginacaoParams): Promise<PaginatedResponse<Hospede>> {
  return apiFetch<PaginatedResponse<Hospede>>(`/api/hospedes${paraQueryString(params)}`);
}

export async function getHospede(id: string): Promise<Hospede> {
  return apiFetch<Hospede>(`/api/hospedes/${id}`);
}

export interface HospedeInput {
  nome: string;
  telefone: string;
  email?: string;
  cpf?: string;
  observacoes?: string;
}

export async function createHospede(input: HospedeInput): Promise<Hospede> {
  return apiFetch<Hospede>("/api/hospedes", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateHospede(id: string, input: Partial<HospedeInput>): Promise<Hospede> {
  return apiFetch<Hospede>(`/api/hospedes/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export async function deleteHospede(id: string): Promise<void> {
  await apiFetch(`/api/hospedes/${id}`, { method: "DELETE" });
}
