"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { clearSession } from "@/lib/auth";
import type { Pousada } from "@/lib/types";

export function SidebarFooter({
  pousada,
  onNavigate,
}: {
  pousada: Pousada | null;
  onNavigate?: () => void;
}) {
  const router = useRouter();

  function handleSignOut() {
    onNavigate?.();
    clearSession();
    toast.info("Você saiu da sua conta.");
    router.push("/app/login");
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="rounded-2xl bg-sidebar-accent/50 px-4 py-4">
        <p className="font-heading text-[0.95rem] leading-tight text-sidebar-foreground">
          {pousada?.nome ?? "Carregando..."}
        </p>
        <p className="mt-0.5 text-xs text-sidebar-foreground/55">
          {pousada ? `${pousada.cidade} · ${pousada.estado}` : ""}
        </p>
      </div>

      <button
        type="button"
        onClick={handleSignOut}
        className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[0.925rem] font-medium text-sidebar-foreground/55 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
      >
        <LogOut className="size-[1.15rem] shrink-0" />
        Sair da conta
      </button>
    </div>
  );
}
