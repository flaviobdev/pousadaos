import { useSyncExternalStore } from "react";
import { apiFetch, ApiError, TOKEN_COOKIE } from "./api";

export type LoginErrorKind = "invalid_credentials" | "network_error" | "api_error";

export interface LoginError {
  kind: LoginErrorKind;
  title: string;
  description: string;
}

export type LoginResult = { ok: true } | { ok: false; error: LoginError };

export interface SessionUsuario {
  id: string;
  nome: string;
  email: string;
  role: "ADMIN" | "RECEPCIONISTA";
  pousadaId: string;
}

interface LoginResponse {
  accessToken: string;
  usuario: SessionUsuario;
}

const USUARIO_STORAGE_KEY = "pousadaos_usuario";
const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;

function salvarSessao(accessToken: string, usuario: SessionUsuario) {
  document.cookie = `${TOKEN_COOKIE}=${accessToken}; path=/; max-age=${SESSION_MAX_AGE_SECONDS}; samesite=lax`;
  localStorage.setItem(USUARIO_STORAGE_KEY, JSON.stringify(usuario));
}

export function clearSession() {
  document.cookie = `${TOKEN_COOKIE}=; path=/; max-age=0`;
  localStorage.removeItem(USUARIO_STORAGE_KEY);
}

export function getSessionUsuario(): SessionUsuario | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USUARIO_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionUsuario;
  } catch {
    return null;
  }
}

let sessaoSnapshotRaw: string | null = null;
let sessaoSnapshotValor: SessionUsuario | null = null;

/** Snapshot estável (mesma referência enquanto o localStorage não mudar) para uso com useSyncExternalStore. */
export function getSessionUsuarioSnapshot(): SessionUsuario | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USUARIO_STORAGE_KEY);
  if (raw === sessaoSnapshotRaw) return sessaoSnapshotValor;
  sessaoSnapshotRaw = raw;
  sessaoSnapshotValor = raw ? safeParseUsuario(raw) : null;
  return sessaoSnapshotValor;
}

function safeParseUsuario(raw: string): SessionUsuario | null {
  try {
    return JSON.parse(raw) as SessionUsuario;
  } catch {
    return null;
  }
}

function semInscricaoSessao() {
  return () => {};
}

function snapshotServidorSessao() {
  return null;
}

/** Lê a sessão do usuário logado, segura para SSR (sem mismatch de hidratação). */
export function useSessionUsuario(): SessionUsuario | null {
  return useSyncExternalStore(semInscricaoSessao, getSessionUsuarioSnapshot, snapshotServidorSessao);
}

export async function signIn(email: string, senha: string): Promise<LoginResult> {
  try {
    const data = await apiFetch<LoginResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, senha }),
    });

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
      return {
        ok: false,
        error: {
          kind: "api_error",
          title: "Não foi possível entrar",
          description: error.message || "Algo deu errado da nossa parte. Tente novamente em instantes.",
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
