import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScreenshotMockup } from "./screenshot-mockup";
import { Waves } from "./waves";
import { linkWhatsapp } from "@/lib/whatsapp";
import hojeScreenshot from "./screenshots/hoje.png";

const LINK_TESTE_GRATIS = linkWhatsapp("Olá! Quero testar o PousadaOS na minha pousada");

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-sidebar text-sidebar-foreground">
      <div
        className="pointer-events-none absolute -top-32 -right-24 size-[32rem] rounded-full opacity-50 blur-3xl"
        style={{ background: "oklch(0.62 0.1 190 / 35%)" }}
      />
      <div
        className="pointer-events-none absolute top-1/2 -left-32 size-96 rounded-full opacity-40 blur-3xl"
        style={{ background: "oklch(0.78 0.09 88 / 30%)" }}
      />

      <div className="relative z-10 mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-8 lg:py-28">
        <div>
          <p className="text-sm font-medium text-sidebar-foreground/60">Gestão simples para pousadas que querem crescer.</p>
          <h1 className="mt-3 font-heading text-[2.1rem] leading-[1.15] font-medium tracking-tight sm:text-5xl sm:leading-[1.1]">
            Todas as reservas da sua pousada, organizadas em um só painel.
          </h1>
          <p className="mt-5 max-w-md text-base text-sidebar-foreground/75 sm:text-lg">
            Centralize reservas do WhatsApp, Booking, Airbnb e outros canais, acompanhe pagamentos e evite conflitos de datas.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              size="lg"
              className="h-12 gap-2 px-6 text-base"
              render={<Link href={LINK_TESTE_GRATIS} target="_blank" rel="noopener noreferrer" />}
              nativeButton={false}
            >
              <MessageCircle />
              Testar grátis por 30 dias
            </Button>
            <p className="text-sm text-sidebar-foreground/55">Direto no WhatsApp, sem cartão de crédito.</p>
          </div>
        </div>

        <ScreenshotMockup
          src={hojeScreenshot}
          alt='Tela "Hoje" do PousadaOS mostrando entradas, saídas e um alerta de conflito de reservas'
          className="min-w-0 w-full lg:max-w-lg lg:justify-self-end"
          priority
        />
      </div>

      <div className="relative z-10 flex justify-center pb-8 text-sidebar-primary/70">
        <Waves />
      </div>
    </section>
  );
}
