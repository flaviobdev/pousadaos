import { PainelInternoLoginForm } from "@/components/painel-interno/painel-interno-login-form";

export default function PainelInternoLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-xs">
        <p className="mb-8 font-mono text-xs tracking-wide text-muted-foreground/70">
          /painel-interno
        </p>
        <h1 className="mb-1 text-lg font-medium text-foreground">acesso restrito</h1>
        <p className="mb-8 text-sm text-muted-foreground">
          Operação da plataforma. Sem cadastro — pergunte a quem já tem acesso.
        </p>
        <PainelInternoLoginForm />
      </div>
    </div>
  );
}
