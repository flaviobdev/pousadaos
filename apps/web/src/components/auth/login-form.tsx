"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2, Lock, Mail, ShieldAlert, TriangleAlert, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { mockSignIn, loginErrorMessages, type LoginErrorCode } from "@/lib/auth";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const errorIcons: Record<LoginErrorCode, typeof TriangleAlert> = {
  invalid_credentials: TriangleAlert,
  account_locked: ShieldAlert,
  network_error: WifiOff,
  unknown: TriangleAlert,
};

export function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [lembrar, setLembrar] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erroCampo, setErroCampo] = useState<{ email?: string; senha?: string }>({});
  const [erroLogin, setErroLogin] = useState<LoginErrorCode | null>(null);

  function validar(): boolean {
    const proximosErros: { email?: string; senha?: string } = {};

    if (!email.trim()) {
      proximosErros.email = "Informe seu e-mail.";
    } else if (!EMAIL_REGEX.test(email.trim())) {
      proximosErros.email = "Informe um e-mail válido.";
    }

    if (!senha) {
      proximosErros.senha = "Informe sua senha.";
    }

    setErroCampo(proximosErros);
    return Object.keys(proximosErros).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErroLogin(null);

    if (!validar()) return;

    setCarregando(true);
    const resultado = await mockSignIn(email.trim(), senha);
    setCarregando(false);

    if (resultado.ok) {
      toast.success("Login realizado com sucesso!");
      router.push("/dashboard");
      return;
    }

    setErroLogin(resultado.error.code);
  }

  const ErroIcon = erroLogin ? errorIcons[erroLogin] : null;
  const mensagemErro = erroLogin ? loginErrorMessages[erroLogin] : null;

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-sm flex-col gap-5" noValidate>
      {mensagemErro && ErroIcon && (
        <Alert variant="destructive">
          <ErroIcon />
          <AlertTitle>{mensagemErro.title}</AlertTitle>
          <AlertDescription>{mensagemErro.description}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">E-mail</Label>
        <div className="relative">
          <Mail className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="seuemail@pousada.com.br"
            className="pl-8"
            value={email}
            aria-invalid={Boolean(erroCampo.email)}
            onChange={(e) => {
              setEmail(e.target.value);
              if (erroCampo.email) setErroCampo((prev) => ({ ...prev, email: undefined }));
            }}
          />
        </div>
        {erroCampo.email && <p className="text-sm text-destructive">{erroCampo.email}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="senha">Senha</Label>
          <button
            type="button"
            className="text-xs font-medium text-primary hover:underline"
            onClick={() =>
              toast.info("Recuperação de senha em breve.", {
                description: "Por enquanto, fale com o suporte da PousadaOS.",
              })
            }
          >
            Esqueci minha senha
          </button>
        </div>
        <div className="relative">
          <Lock className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="senha"
            type={mostrarSenha ? "text" : "password"}
            autoComplete="current-password"
            placeholder="••••••••"
            className="pl-8 pr-9"
            value={senha}
            aria-invalid={Boolean(erroCampo.senha)}
            onChange={(e) => {
              setSenha(e.target.value);
              if (erroCampo.senha) setErroCampo((prev) => ({ ...prev, senha: undefined }));
            }}
          />
          <button
            type="button"
            aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
            onClick={() => setMostrarSenha((v) => !v)}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {mostrarSenha ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        {erroCampo.senha && <p className="text-sm text-destructive">{erroCampo.senha}</p>}
      </div>

      <label className="group flex items-center gap-2 text-sm text-muted-foreground select-none">
        <Checkbox checked={lembrar} onCheckedChange={setLembrar} />
        Lembrar de mim
      </label>

      <Button type="submit" disabled={carregando} className="h-10 w-full">
        {carregando ? (
          <>
            <Loader2 className="animate-spin" />
            Entrando...
          </>
        ) : (
          "Entrar"
        )}
      </Button>

      <p className={cn("text-center text-xs text-muted-foreground")}>
        Problemas para acessar? Fale com o suporte da PousadaOS.
      </p>
    </form>
  );
}
