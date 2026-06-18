import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = "default",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "primary" | "warm";
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card px-5 py-5 shadow-[0_1px_2px_oklch(0.255_0.029_50/0.04)]">
      <div className="flex items-center gap-2.5 text-muted-foreground">
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-lg",
            tone === "primary" && "bg-accent text-accent-foreground",
            tone === "warm" && "bg-secondary text-secondary-foreground",
            tone === "default" && "bg-muted text-muted-foreground",
          )}
        >
          <Icon className="size-4" />
        </span>
        <span className="text-sm font-medium">{label}</span>
      </div>
      <p className="mt-3 font-heading text-3xl font-medium tracking-tight text-foreground">
        {value}
      </p>
      {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}
