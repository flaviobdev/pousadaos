import { randomBytes } from "crypto";

export const SALT_ROUNDS = 10;

export function gerarSenhaTemporaria(): string {
  return randomBytes(9)
    .toString("base64")
    .replace(/[+/=]/g, "")
    .slice(0, 10);
}
