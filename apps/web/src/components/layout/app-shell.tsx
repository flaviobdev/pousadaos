"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Logo } from "./logo";
import { SidebarNav } from "./sidebar-nav";
import { SidebarFooter } from "./sidebar-footer";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full">
      <aside className="hidden w-72 shrink-0 flex-col bg-sidebar px-5 py-7 text-sidebar-foreground lg:flex">
        <Logo className="px-1.5 text-sidebar-foreground" />
        <div className="mt-10 flex-1">
          <SidebarNav />
        </div>
        <SidebarFooter />
      </aside>

      <div className="flex min-h-screen w-full flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-border/70 bg-background/80 px-4 py-3.5 backdrop-blur-sm lg:hidden">
          <Logo />
          <Button
            variant="outline"
            size="icon"
            aria-label="Abrir menu"
            onClick={() => setOpen(true)}
          >
            <Menu className="size-5" />
          </Button>
        </header>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent
            side="left"
            className="w-72 border-none bg-sidebar p-0 text-sidebar-foreground"
          >
            <SheetTitle className="sr-only">Menu de navegação</SheetTitle>
            <div className="flex h-full flex-col px-5 py-7">
              <Logo className="px-1.5 text-sidebar-foreground" />
              <div className="mt-10 flex-1">
                <SidebarNav onNavigate={() => setOpen(false)} />
              </div>
              <SidebarFooter onNavigate={() => setOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
