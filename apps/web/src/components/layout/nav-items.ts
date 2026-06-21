import type { LucideIcon } from "lucide-react";
import { CalendarCheck, LayoutDashboard, CalendarRange, BedDouble, CirclePlus, Contact, History, Settings, Users, Wallet } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  somenteAdmin?: boolean;
}

export const navItems: NavItem[] = [
  { href: "/app/hoje", label: "Hoje", icon: CalendarCheck },
  { href: "/app/painel", label: "Painel", icon: LayoutDashboard },
  { href: "/app/reservas", label: "Reservas", icon: CalendarRange },
  { href: "/app/reservas/nova", label: "Nova reserva", icon: CirclePlus },
  { href: "/app/quartos", label: "Quartos", icon: BedDouble },
  { href: "/app/hospedes", label: "Hóspedes", icon: Contact },
  { href: "/app/financeiro", label: "Financeiro", icon: Wallet, somenteAdmin: true },
  { href: "/app/usuarios", label: "Usuários", icon: Users, somenteAdmin: true },
  { href: "/app/auditoria", label: "Atividade", icon: History, somenteAdmin: true },
  { href: "/app/configuracoes", label: "Configurações", icon: Settings, somenteAdmin: true },
];
