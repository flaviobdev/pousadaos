"use client";

import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { Logo } from "./logo";
import { SidebarNav } from "./sidebar-nav";
import { SidebarFooter } from "./sidebar-footer";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { InstallPrompt } from "@/components/install-prompt";
import { InstallPromptIOS } from "@/components/install-prompt-ios";
import { getPousada } from "@/lib/api";
import type { Pousada } from "@/lib/types";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [pousada, setPousada] = useState<Pousada | null>(null);

  useEffect(() => {
    getPousada()
      .then(setPousada)
      .catch(() => {});
  }, []);

  return (
    <div className="flex min-h-screen w-full">
      <aside className="hidden w-72 shrink-0 flex-col bg-sidebar px-5 py-7 text-sidebar-foreground lg:flex">
        <div className="flex items-center justify-between gap-2 px-1.5">
          <Logo className="text-sidebar-foreground" />
          <ThemeToggle />
        </div>
        <div className="mt-10 flex-1">
          <SidebarNav />
        </div>
        <SidebarFooter pousada={pousada} />
      </aside>

      <div className="flex min-h-screen w-full min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-border/70 bg-background/80 px-4 py-3.5 backdrop-blur-sm lg:hidden">
          <Logo />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              variant="outline"
              size="icon"
              aria-label="Abrir menu"
              onClick={() => setOpen(true)}
            >
              <Menu className="size-5" />
            </Button>
          </div>
        </header>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent
            side="left"
            className="w-72 border-none bg-sidebar p-0 text-sidebar-foreground"
          >
            <SheetTitle className="sr-only">Menu de navegação</SheetTitle>
            <div className="flex h-full flex-col px-5 py-7">
              <div className="flex items-center justify-between gap-2 px-1.5">
                <Logo className="text-sidebar-foreground" />
                <ThemeToggle />
              </div>
              <div className="mt-10 flex-1">
                <SidebarNav onNavigate={() => setOpen(false)} />
              </div>
              <SidebarFooter pousada={pousada} onNavigate={() => setOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          <div className="mx-auto w-full min-w-0 max-w-6xl">{children}</div>
        </main>
      </div>

      {/* Mutuamente exclusivos por natureza: beforeinstallprompt nunca dispara no iOS, e a
          detecção de iOS nunca dá true fora dele — não precisa de um switch explícito aqui. */}
      <InstallPrompt />
      <InstallPromptIOS />
    </div>
  );
}
