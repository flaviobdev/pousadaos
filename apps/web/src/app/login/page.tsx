import { Logo } from "@/components/layout/logo";
import { AuthShowcase } from "@/components/auth/auth-showcase";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col justify-between px-6 py-8 sm:px-12 sm:py-10">
        <Logo className="lg:hidden" />

        <div className="flex flex-1 flex-col items-center justify-center">
          <div className="flex w-full max-w-sm flex-col gap-8">
            <div>
              <h1 className="font-heading text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
                Bem-vindo de volta
              </h1>
              <p className="mt-1.5 text-[0.95rem] text-muted-foreground">
                Entre com sua conta para gerenciar sua pousada.
              </p>
            </div>
            <LoginForm />
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground/70">
          PousadaOS © {new Date().getFullYear()} · Feito para pousadas do Nordeste
        </p>
      </div>

      <AuthShowcase />
    </div>
  );
}
