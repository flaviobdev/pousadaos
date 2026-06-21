import { cn } from "@/lib/utils";
import { ScreenshotMockup } from "./screenshot-mockup";
import painelDiaScreenshot from "./screenshots/painel-dia.png";
import calendarioScreenshot from "./screenshots/calendario.png";
import quartosScreenshot from "./screenshots/quartos.png";
import financeiroScreenshot from "./screenshots/financeiro.png";

const itens = [
  {
    src: painelDiaScreenshot,
    alt: 'Tela "Hoje" mostrando quartos para limpar e pagamentos pendentes',
    titulo: "Painel do Dia",
    descricao: "O que fazer hoje: quem chega, quem sai, quartos para arrumar e quem ainda deve.",
  },
  {
    src: calendarioScreenshot,
    alt: "Calendário de reservas com os quartos nas linhas e os dias nas colunas",
    titulo: "Calendário de reservas",
    descricao: "Todos os quartos, dia a dia, numa visão só — direto, Booking e Airbnb juntos.",
  },
  {
    src: quartosScreenshot,
    alt: "Lista de quartos com status de livre, ocupado, limpeza e manutenção",
    titulo: "Quartos",
    descricao: "Status de cada quarto em tempo real: livre, ocupado, em limpeza ou manutenção.",
  },
  {
    src: financeiroScreenshot,
    alt: "Tela financeira com receita do mês, pagamentos pendentes e ticket médio",
    titulo: "Financeiro",
    descricao: "Receita do mês, pagamentos pendentes e relatório pronto para o contador.",
  },
];

export function GaleriaSection() {
  return (
    <section className="bg-muted/40 px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-xl text-center">
          <p className="text-sm font-medium tracking-wide text-primary uppercase">O sistema por dentro</p>
          <h2 className="mt-3 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
            Cada parte da pousada, numa tela
          </h2>
        </div>

        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:gap-x-8 lg:gap-y-16">
          {itens.map(({ src, alt, titulo, descricao }, i) => (
            <div key={titulo} className={cn("min-w-0", i % 2 === 1 && "lg:translate-y-10")}>
              <ScreenshotMockup src={src} alt={alt} className="w-full" />
              <p className="mt-4 font-heading text-base font-medium text-foreground">{titulo}</p>
              <p className="mt-1 text-sm text-muted-foreground">{descricao}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
