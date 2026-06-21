import type { LucideIcon } from "lucide-react";
import { CalendarRange, MessageCircle, TriangleAlert, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

interface Bloco {
  icon: LucideIcon;
  dor: string;
  solucao: string;
  recurso: string;
  iconBg: string;
  iconFg: string;
}

const blocos: Bloco[] = [
  {
    icon: CalendarRange,
    dor: "O caderno rasurado, cheio de setas e anotações por cima de anotações",
    solucao:
      "Veja entradas, saídas e disponibilidade de cada quarto em uma linha do tempo sempre atualizada — sem precisar confirmar datas de novo.",
    recurso: "Calendário de reservas",
    iconBg: "bg-accent",
    iconFg: "text-accent-foreground",
  },
  {
    icon: TriangleAlert,
    dor: "Aquele friozinho na barriga: \"deixa eu checar de novo no Booking e no Airbnb antes de confirmar\"",
    solucao:
      "Com todas as reservas registradas no PousadaOS, o sistema identifica conflitos de datas e avisa antes que você confirme.",
    recurso: "Alerta anti-overbooking",
    iconBg: "bg-amber-500/20",
    iconFg: "text-amber-700 dark:text-amber-400",
  },
  {
    icon: Wallet,
    dor: "O hóspede jura que já mandou o Pix do sinal, e o comprovante não aparece em lugar nenhum",
    solucao: "Cada reserva mostra quanto já foi pago, quanto ainda falta e mantém o comprovante no mesmo lugar — sem caçar prints no WhatsApp.",
    recurso: "Controle de sinal",
    iconBg: "bg-chart-2/20",
    iconFg: "text-chart-2",
  },
  {
    icon: MessageCircle,
    dor: "A mesma mensagem, digitada de novo para cada hóspede",
    solucao: "Confirmações de reserva, cobranças de sinal e lembretes de chegada ficam prontos para enviar pelo WhatsApp com apenas um clique.",
    recurso: "Integração com WhatsApp",
    iconBg: "bg-primary/15",
    iconFg: "text-primary",
  },
];

export function DoresSection() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-xl text-center">
        <p className="text-sm font-medium tracking-wide text-primary uppercase">O que muda no dia a dia</p>
        <h2 className="mt-3 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
          Os mesmos problemas de sempre, resolvidos
        </h2>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2">
        {blocos.map((bloco) => {
          const Icon = bloco.icon;
          return (
            <div
              key={bloco.recurso}
              className="rounded-2xl border border-border/70 bg-card px-6 py-6 sm:px-7 sm:py-7"
            >
              <span
                className={cn("flex size-10 items-center justify-center rounded-xl", bloco.iconBg, bloco.iconFg)}
              >
                <Icon className="size-5" />
              </span>
              <p className="mt-4 font-heading text-lg font-medium text-foreground">{bloco.dor}</p>
              <p className="mt-2 text-sm text-muted-foreground">{bloco.solucao}</p>
              <p className={cn("mt-3 text-sm font-medium", bloco.iconFg)}>{bloco.recurso}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
