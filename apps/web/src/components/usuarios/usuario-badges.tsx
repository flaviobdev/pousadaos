import { ShieldCheck, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { RoleUsuario } from "@/lib/types";

export const roleLabel: Record<RoleUsuario, string> = {
  ADMIN: "Administrador",
  RECEPCIONISTA: "Recepcionista",
};

export function RoleBadge({ role }: { role: RoleUsuario }) {
  if (role === "ADMIN") {
    return (
      <Badge className="gap-1">
        <ShieldCheck className="size-3.5" />
        {roleLabel.ADMIN}
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className="gap-1">
      <UserRound className="size-3.5" />
      {roleLabel.RECEPCIONISTA}
    </Badge>
  );
}

export function StatusUsuarioBadge({ ativo }: { ativo: boolean }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent font-medium",
        ativo ? "bg-status-livre text-status-livre-foreground" : "bg-muted text-muted-foreground",
      )}
    >
      {ativo ? "Ativo" : "Inativo"}
    </Badge>
  );
}
