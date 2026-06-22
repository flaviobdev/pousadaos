import { useSyncExternalStore } from "react";
import { apiFetch, ApiError } from "./api";

export type PainelInternoLoginErrorKind = "invalid_credentials" | "network_error" | "api_error";

export interface PainelInternoLoginError {
  kind: PainelInternoLoginErrorKind;
  title: string;
  description: string;
}

export type PainelInternoLoginResult = { ok: true } | { ok: false; error: PainelInternoLoginError };

export interface PainelInternoUsuario {
  id: string;
  nome: string;
  email: string;
  role: "SUPER_ADMIN";
}

interface PainelInternoLoginResponse {
  accessToken: string;
  usuario: PainelInternoUsuario;
}

export const PAINEL_INTERNO_TOKEN_COOKIE = "pousadaos_painel_interno_token";
const USUARIO_STORAGE_KEY = "pousadaos_painel_interno_usuario";
const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;

function getPainelInternoToken(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${PAINEL_INTERNO_TOKEN_COOKIE}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function salvarSessao(accessToken: string, usuario: PainelInternoUsuario) {
  document.cookie = `${PAINEL_INTERNO_TOKEN_COOKIE}=${accessToken}; path=/; max-age=${SESSION_MAX_AGE_SECONDS}; samesite=lax`;
  localStorage.setItem(USUARIO_STORAGE_KEY, JSON.stringify(usuario));
}

export function clearPainelInternoSession() {
  document.cookie = `${PAINEL_INTERNO_TOKEN_COOKIE}=; path=/; max-age=0`;
  localStorage.removeItem(USUARIO_STORAGE_KEY);
}

function getPainelInternoUsuarioSnapshotRaw(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(USUARIO_STORAGE_KEY);
}

let snapshotRaw: string | null = null;
let snapshotValor: PainelInternoUsuario | null = null;

function getPainelInternoUsuarioSnapshot(): PainelInternoUsuario | null {
  const raw = getPainelInternoUsuarioSnapshotRaw();
  if (raw === snapshotRaw) return snapshotValor;
  snapshotRaw = raw;
  snapshotValor = raw ? safeParseUsuario(raw) : null;
  return snapshotValor;
}

function safeParseUsuario(raw: string): PainelInternoUsuario | null {
  try {
    return JSON.parse(raw) as PainelInternoUsuario;
  } catch {
    return null;
  }
}

function semInscricao() {
  return () => {};
}

function snapshotServidor() {
  return null;
}

/** Lê a sessão do super admin logado, segura para SSR (sem mismatch de hidratação). */
export function usePainelInternoUsuario(): PainelInternoUsuario | null {
  return useSyncExternalStore(semInscricao, getPainelInternoUsuarioSnapshot, snapshotServidor);
}

export function getPainelInternoApiToken(): string | null {
  return getPainelInternoToken();
}

export async function signInPainelInterno(email: string, senha: string): Promise<PainelInternoLoginResult> {
  try {
    const data = await apiFetch<PainelInternoLoginResponse>(
      "/api/painel-interno/auth/login",
      { method: "POST", body: JSON.stringify({ email, senha }) },
      null,
    );

    salvarSessao(data.accessToken, data.usuario);
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        return {
          ok: false,
          error: {
            kind: "invalid_credentials",
            title: "E-mail ou senha incorretos",
            description: "Verifique os dados digitados e tente novamente.",
          },
        };
      }
      if (error.status === 429) {
        return {
          ok: false,
          error: {
            kind: "api_error",
            title: "Muitas tentativas",
            description: "Aguarde alguns minutos antes de tentar novamente.",
          },
        };
      }
      return {
        ok: false,
        error: {
          kind: "api_error",
          title: "Não foi possível entrar",
          description: error.message || "Algo deu errado. Tente novamente em instantes.",
        },
      };
    }
    return {
      ok: false,
      error: {
        kind: "network_error",
        title: "Sem conexão com o servidor",
        description: "Verifique sua internet e tente novamente.",
      },
    };
  }
}
