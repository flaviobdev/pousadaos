"use client";

import type { ReactNode } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { ConfiguracoesTabs } from "@/components/configuracoes/configuracoes-tabs";
import { useSessionUsuario } from "@/lib/auth";

export default function ConfiguracoesLayout({ children }: { children: ReactNode }) {
  const usuarioLogado = useSessionUsuario();

  if (usuarioLogado && usuarioLogado.role !== "ADMIN") {
    return (
      <div>
        <PageHeader title="Configurações" />
        <p className="text-sm text-muted-foreground">Esta área é restrita a administradores.</p>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Configurações" description="Dados da pousada, integrações e plano do SaaS." />
      <ConfiguracoesTabs />
      <div className="mt-6">{children}</div>
    </div>
  );
}
