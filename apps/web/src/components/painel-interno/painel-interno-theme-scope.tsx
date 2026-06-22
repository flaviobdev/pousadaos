"use client";

import { useEffect } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";

export function PainelInternoThemeScope({
  children,
  fontVariableClass,
}: {
  children: React.ReactNode;
  fontVariableClass: string;
}) {
  // O layout (server component) já adicionou essas classes em <html> via script inline, antes da
  // primeira pintura (evita flash de tema). Esse efeito só garante a limpeza ao navegar de volta
  // pro produto (/app), já que <html> é compartilhado entre as duas áreas.
  useEffect(() => {
    return () => {
      document.documentElement.classList.remove("painel-interno", fontVariableClass);
    };
  }, [fontVariableClass]);

  return (
    <div className="min-h-screen font-sans antialiased">
      <TooltipProvider delay={200}>{children}</TooltipProvider>
      <Toaster theme="dark" />
    </div>
  );
}
