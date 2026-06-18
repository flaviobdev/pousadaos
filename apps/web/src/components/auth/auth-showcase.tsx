import { LogoMark } from "@/components/layout/logo";

const destaques = [
  "Veja quem chega e quem sai, sem precisar perguntar",
  "Reservas organizadas quarto a quarto, dia a dia",
  "Saiba quanto entrou no caixa sem abrir planilha",
];

export function AuthShowcase() {
  return (
    <div className="relative hidden h-full flex-col justify-between overflow-hidden bg-sidebar px-12 py-12 text-sidebar-foreground lg:flex">
      <div
        className="pointer-events-none absolute -top-24 -right-24 size-[28rem] rounded-full opacity-50 blur-3xl"
        style={{ background: "oklch(0.62 0.1 190 / 35%)" }}
      />
      <div
        className="pointer-events-none absolute top-1/3 -left-32 size-80 rounded-full opacity-40 blur-3xl"
        style={{ background: "oklch(0.78 0.09 88 / 30%)" }}
      />

      <div className="relative z-10 flex items-center gap-2.5">
        <LogoMark className="size-9" />
        <span className="font-heading text-2xl font-medium tracking-tight">
          Pousada<span className="font-semibold">OS</span>
        </span>
      </div>

      <div className="relative z-10 max-w-md">
        <p className="font-heading text-[2.1rem] leading-[1.2] font-medium tracking-tight">
          Sua pousada, organizada do jeito que ela merece.
        </p>
        <ul className="mt-8 flex flex-col gap-3.5">
          {destaques.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-[0.95rem] text-sidebar-foreground/75">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-sidebar-primary" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative z-10">
        <Waves />
        <p className="mt-4 text-xs text-sidebar-foreground/45">
          PousadaOS · Gestão simples para pousadas do Nordeste
        </p>
      </div>
    </div>
  );
}

function Waves() {
  return (
    <svg viewBox="0 0 400 40" className="w-full max-w-xs text-sidebar-primary/70" fill="none" aria-hidden="true">
      <path
        d="M0 20c20-10 40-10 60 0s40 10 60 0 40-10 60 0 40 10 60 0 40-10 60 0 40 10 60 0"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="animate-[wave-drift_9s_ease-in-out_infinite]"
      />
      <path
        d="M0 28c20-10 40-10 60 0s40 10 60 0 40-10 60 0 40 10 60 0 40-10 60 0 40 10 60 0"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.4"
        className="animate-[wave-drift_12s_ease-in-out_infinite_reverse]"
      />
    </svg>
  );
}
