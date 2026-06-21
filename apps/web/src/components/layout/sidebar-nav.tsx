"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "./nav-items";
import { cn } from "@/lib/utils";
import { useSessionUsuario } from "@/lib/auth";

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const usuario = useSessionUsuario();
  const itensVisiveis = navItems.filter((item) => !item.somenteAdmin || usuario?.role === "ADMIN");

  return (
    <nav className="flex flex-col gap-1">
      {itensVisiveis.map((item) => {
        const active =
          item.href === "/app/reservas"
            ? pathname === "/app/reservas"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[0.925rem] font-medium transition-colors",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
            )}
          >
            <Icon
              className={cn(
                "size-[1.15rem] shrink-0",
                active ? "text-sidebar-primary" : "text-sidebar-foreground/50",
              )}
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
