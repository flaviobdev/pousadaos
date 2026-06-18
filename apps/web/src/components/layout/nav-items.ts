import type { LucideIcon } from "lucide-react";
import { LayoutDashboard, CalendarRange, BedDouble, CirclePlus } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const navItems: NavItem[] = [
  { href: "/dashboard", label: "Painel", icon: LayoutDashboard },
  { href: "/reservas", label: "Calendário", icon: CalendarRange },
  { href: "/reservas/nova", label: "Nova reserva", icon: CirclePlus },
  { href: "/quartos", label: "Quartos", icon: BedDouble },
];
