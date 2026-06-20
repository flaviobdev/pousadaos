"use client";

import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import { THEME_OVERRIDE_KEY } from "@/lib/theme-time";
import { useMounted } from "@/lib/use-mounted";

/**
 * O sol do logo se põe atrás da onda e nasce como lua — mesma cena, dois momentos do dia.
 * Coordenadas pensadas num viewBox 0–40, igual ao LogoMark, pra manter a mesma "régua" visual.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Mudar para tema claro" : "Mudar para tema escuro"}
      onClick={() => {
        localStorage.setItem(THEME_OVERRIDE_KEY, "1");
        setTheme(isDark ? "light" : "dark");
      }}
      className={cn(
        "relative size-10 shrink-0 overflow-hidden rounded-full border border-white/15 outline-none transition-shadow focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
    >
      {/* céu diurno */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none",
          isDark ? "opacity-0" : "opacity-100",
        )}
        style={{ background: "linear-gradient(to bottom, oklch(0.84 0.07 178), oklch(0.94 0.04 80))" }}
      />

      {/* céu noturno */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none",
          isDark ? "opacity-100" : "opacity-0",
        )}
        style={{ background: "linear-gradient(to bottom, oklch(0.22 0.03 250), oklch(0.32 0.05 220))" }}
      >
        {[
          { top: 8, left: 8 },
          { top: 6, left: 17 },
          { top: 11, left: 30 },
        ].map((star, i) => (
          <span
            key={i}
            className="absolute size-[2px] rounded-full bg-[oklch(0.92_0.01_80)]"
            style={{ top: star.top, left: star.left }}
          />
        ))}
      </span>

      {/* sol / lua */}
      <span
        aria-hidden="true"
        className="absolute size-3.5 rounded-full transition-[top,left,background-color,box-shadow] duration-500 ease-out motion-reduce:transition-none"
        style={{
          top: isDark ? 19 : 5,
          left: isDark ? 22 : 6,
          background: isDark ? "oklch(0.88 0.02 250)" : "oklch(0.8 0.11 85)",
          boxShadow: isDark
            ? "inset -3px -2px 0 0 oklch(0.45 0.04 240 / 55%)"
            : "0 0 8px 2px oklch(0.8 0.11 85 / 45%)",
        }}
      />

      {/* horizonte da lagoa */}
      <svg viewBox="0 0 40 40" className="absolute inset-0 size-full" aria-hidden="true">
        <path
          d="M2 29c3-3 6-3 9 0s6 3 9 0 6-3 9 0 6 3 9 0"
          stroke="oklch(0.55 0.09 196)"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
          opacity={isDark ? 0.55 : 0.9}
          className="transition-opacity duration-500 motion-reduce:transition-none"
        />
      </svg>
    </button>
  );
}
