"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const abas = [
  { href: "/app/configuracoes", label: "Dados da pousada" },
  { href: "/app/configuracoes/whatsapp", label: "WhatsApp" },
  { href: "/app/configuracoes/tarifas", label: "Tarifas" },
  { href: "/app/configuracoes/plano", label: "Plano e pagamento" },
];

export function ConfiguracoesTabs() {
  const pathname = usePathname();

  return (
    <nav className="flex w-full items-center gap-1 overflow-x-auto rounded-lg bg-muted p-[3px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:w-fit">
      {abas.map((aba) => {
        const active = pathname === aba.href;
        return (
          <Link
            key={aba.href}
            href={aba.href}
            className={cn(
              "shrink-0 rounded-md px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-all",
              active ? "bg-background text-foreground shadow-sm" : "text-foreground/60 hover:text-foreground",
            )}
          >
            {aba.label}
          </Link>
        );
      })}
    </nav>
  );
}
