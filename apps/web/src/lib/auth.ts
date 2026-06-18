export type LoginErrorCode =
  | "invalid_credentials"
  | "account_locked"
  | "network_error"
  | "unknown";

export interface LoginError {
  code: LoginErrorCode;
}

export type LoginResult = { ok: true } | { ok: false; error: LoginError };

export const loginErrorMessages: Record<LoginErrorCode, { title: string; description: string }> = {
  invalid_credentials: {
    title: "E-mail ou senha incorretos",
    description: "Verifique os dados digitados e tente novamente.",
  },
  account_locked: {
    title: "Muitas tentativas de acesso",
    description: "Por segurança, bloqueamos o acesso por alguns minutos. Tente novamente em breve.",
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

/**
 * Stub de autenticação — substituir pela chamada real à API quando o
 * backend existir. Mantém o mesmo formato de retorno (LoginResult) para
 * que a tela de login não precise mudar quando a integração for feita.
 */
export async function mockSignIn(email: string, password: string): Promise<LoginResult> {
  await new Promise((resolve) => setTimeout(resolve, 900));

  if (password === "bloqueado123") {
    return { ok: false, error: { code: "account_locked" } };
  }
  if (password === "semrede123") {
    return { ok: false, error: { code: "network_error" } };
  }
  if (email.toLowerCase() === "dona@pousadaventodomar.com.br" && password === "pousada123") {
    return { ok: true };
  }
  return { ok: false, error: { code: "invalid_credentials" } };
}
