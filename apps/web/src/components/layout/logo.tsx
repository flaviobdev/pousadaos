export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="20" cy="15" r="8" fill="currentColor" className="text-[oklch(0.78_0.09_88)]" />
      <path
        d="M2 26c3-3 6-3 9 0s6 3 9 0 6-3 9 0 6 3 9 0"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="text-[oklch(0.62_0.1_190)]"
      />
      <path
        d="M2 33c3-3 6-3 9 0s6 3 9 0 6-3 9 0 6 3 9 0"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.55"
        className="text-[oklch(0.62_0.1_190)]"
      />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className ?? ""}`}>
      <LogoMark className="size-8 shrink-0" />
      <span className="font-heading text-xl font-medium tracking-tight">
        Pousada<span className="font-semibold">OS</span>
      </span>
    </div>
  );
}
