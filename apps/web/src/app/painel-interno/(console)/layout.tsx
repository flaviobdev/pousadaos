"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { clearPainelInternoSession, usePainelInternoUsuario } from "@/lib/auth-painel-interno";

export default function PainelInternoConsoleLayout({ children }: { children: React.ReactNode }) {
  const usuario = usePainelInternoUsuario();
  const router = useRouter();

  function sair() {
    clearPainelInternoSession();
    router.push("/painel-interno/login");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between gap-4 border-b border-border/70 px-5 py-3">
        <div className="flex items-center gap-5">
          <Link href="/painel-interno/pousadas" className="font-mono text-sm text-foreground">
            pousadaos<span className="text-muted-foreground">://</span>ops
          </Link>
          <nav className="flex items-center gap-4 text-sm text-muted-foreground">
            <Link href="/painel-interno/pousadas" className="hover:text-foreground">
              Pousadas
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          {usuario && <span className="font-mono text-xs text-muted-foreground">{usuario.email}</span>}
          <Button type="button" variant="ghost" size="icon-sm" onClick={sair} aria-label="Sair">
            <LogOut className="size-4" />
          </Button>
        </div>
      </header>
      <main className="flex-1 px-5 py-8">
        <div className="mx-auto w-full max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
