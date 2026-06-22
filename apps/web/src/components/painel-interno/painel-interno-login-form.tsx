"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, TriangleAlert, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  signInPainelInterno,
  type PainelInternoLoginError,
  type PainelInternoLoginErrorKind,
} from "@/lib/auth-painel-interno";

const errorIcons: Record<PainelInternoLoginErrorKind, typeof TriangleAlert> = {
  invalid_credentials: TriangleAlert,
  network_error: WifiOff,
  api_error: TriangleAlert,
};

export function PainelInternoLoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<PainelInternoLoginError | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);

    if (!email.trim() || !senha) {
      setErro({
        kind: "invalid_credentials",
        title: "Preencha email e senha",
        description: "Os dois campos são obrigatórios.",
      });
      return;
    }

    setCarregando(true);
    const resultado = await signInPainelInterno(email.trim(), senha);
    setCarregando(false);

    if (resultado.ok) {
      router.push("/painel-interno/pousadas");
      return;
    }

    setErro(resultado.error);
  }

  const ErroIcon = erro ? errorIcons[erro.kind] : null;

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-5" noValidate>
      {erro && ErroIcon && (
        <Alert variant="destructive">
          <ErroIcon />
          <AlertTitle>{erro.title}</AlertTitle>
          <AlertDescription>{erro.description}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="painel-interno-email">Email</Label>
        <Input
          id="painel-interno-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="painel-interno-senha">Senha</Label>
        <Input
          id="painel-interno-senha"
          type="password"
          autoComplete="current-password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />
      </div>

      <Button type="submit" disabled={carregando} className="h-10 w-full font-mono">
        {carregando ? (
          <>
            <Loader2 className="animate-spin" />
            autenticando
          </>
        ) : (
          "entrar"
        )}
      </Button>
    </form>
  );
}
