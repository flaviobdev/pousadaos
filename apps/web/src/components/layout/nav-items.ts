import type { LucideIcon } from "lucide-react";
import { LayoutDashboard, CalendarRange, BedDouble, CirclePlus, Contact, Settings, Users, Wallet } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  somenteAdmin?: boolean;
}

export const navItems: NavItem[] = [
  { href: "/dashboard", label: "Painel", icon: LayoutDashboard },
  { href: "/reservas", label: "Reservas", icon: CalendarRange },
  { href: "/reservas/nova", label: "Nova reserva", icon: CirclePlus },
  { href: "/quartos", label: "Quartos", icon: BedDouble },
  { href: "/hospedes", label: "Hóspedes", icon: Contact },
  { href: "/financeiro", label: "Financeiro", icon: Wallet, somenteAdmin: true },
  { href: "/usuarios", label: "Usuários", icon: Users, somenteAdmin: true },
  { href: "/configuracoes", label: "Configurações", icon: Settings, somenteAdmin: true },
];
