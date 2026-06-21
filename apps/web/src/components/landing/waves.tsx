import { cn } from "@/lib/utils";

// Mesmo motivo de ondas já usado em AuthShowcase (tela de login) — reaproveitado aqui para os
// dois blocos "madeira escura" que abrem e fecham a landing, mantendo a mesma identidade visual.
export function Waves({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 40" className={cn("w-full max-w-xs", className)} fill="none" aria-hidden="true">
      <path
        d="M0 20c20-10 40-10 60 0s40 10 60 0 40-10 60 0 40 10 60 0 40-10 60 0 40 10 60 0"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="motion-safe:animate-[wave-drift_9s_ease-in-out_infinite]"
      />
      <path
        d="M0 28c20-10 40-10 60 0s40 10 60 0 40-10 60 0 40 10 60 0 40-10 60 0 40 10 60 0"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.4"
        className="motion-safe:animate-[wave-drift_12s_ease-in-out_infinite_reverse]"
      />
    </svg>
  );
}
