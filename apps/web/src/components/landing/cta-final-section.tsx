import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Waves } from "./waves";
import { linkWhatsapp } from "@/lib/whatsapp";

const LINK_TESTE_GRATIS = linkWhatsapp("Olá! Quero testar o PousadaOS na minha pousada");

export function CtaFinalSection() {
  return (
    <section className="relative overflow-hidden bg-sidebar text-sidebar-foreground">
      <div
        className="pointer-events-none absolute top-0 left-1/2 size-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 blur-3xl"
        style={{ background: "oklch(0.62 0.1 190 / 30%)" }}
      />

      <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center px-5 py-20 text-center sm:px-8 sm:py-28">
        <h2 className="font-heading text-3xl font-medium tracking-tight sm:text-4xl">
          Teste 30 dias grátis. A gente configura sua pousada para você.
        </h2>
        <p className="mt-4 max-w-lg text-base text-sidebar-foreground/75">
          Manda uma mensagem agora — sem cartão, sem compromisso. Em pouco tempo sua pousada já está
          rodando no sistema.
        </p>
        <Button
          size="lg"
          className="mt-8 h-12 gap-2 px-6 text-base"
          render={<Link href={LINK_TESTE_GRATIS} target="_blank" rel="noopener noreferrer" />}
          nativeButton={false}
        >
          <MessageCircle />
          Falar no WhatsApp
        </Button>

        <div className="mt-12 text-sidebar-primary/70">
          <Waves />
        </div>
      </div>
    </section>
  );
}
