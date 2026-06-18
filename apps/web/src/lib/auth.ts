import { apiFetch, ApiError } from "./api";

export type LoginErrorCode = "invalid_credentials" | "network_error" | "unknown";

export interface LoginError {
  code: LoginErrorCode;
}

export type LoginResult = { ok: true } | { ok: false; error: LoginError };

export const loginErrorMessages: Record<LoginErrorCode, { title: string; description: string }> = {
  invalid_credentials: {
    title: "E-mail ou senha incorretos",
    description: "Verifique os dados digitados e tente novamente.",
  },
  network_error: {
    title: "Sem conexão com o servidor",
    description: "Verifique sua internet e tente novamente.",
  },
  unknown: {
    title: "Não foi possível entrar",
    description: "Algo deu errado da nossa parte. Tente novamente em instantes.",
  },
};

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

const TOKEN_COOKIE = "pousadaos_token";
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
      return { ok: false, error: { code: error.status === 401 ? "invalid_credentials" : "unknown" } };
    }
    return { ok: false, error: { code: "network_error" } };
  }
}
