import type { Metadata } from "next";
import { MessageCircle, Mail } from "lucide-react";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { linkWhatsapp } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Sobre o PousadaOS",
  description: "Conheça o PousadaOS, sistema de gestão criado em Maceió especificamente para pousadas pequenas do Nordeste.",
};

const LINK_WHATSAPP = linkWhatsapp("Olá! Vi a página Sobre e queria saber mais sobre o PousadaOS");

export default function SobrePage() {
  return (
    <div className="flex min-h-full flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-16 sm:px-8 sm:py-24">
        <p className="text-sm font-medium tracking-wide text-primary uppercase">Sobre</p>
        <h1 className="mt-3 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
          Feito em Maceió, para quem toca uma pousada de perto
        </h1>

        <div className="mt-8 space-y-5 text-base text-muted-foreground">
          <p>
            O PousadaOS foi criado por Flavio, desenvolvedor de Maceió-AL. Antes de virar sistema, era
            só uma planilha tentando dar conta de reservas que chegavam pelo WhatsApp, Booking e
            Airbnb ao mesmo tempo — e a sensação constante de não saber se um quarto já estava
            comprometido com outro hóspede.
          </p>
          <p>
            Essa dor é comum a praticamente toda pousada pequena do Nordeste: o caderno rasurado,
            o comprovante de Pix perdido na conversa do WhatsApp, o medo de overbooking na alta
            temporada. O PousadaOS nasceu para resolver esses problemas específicos, sem as telas e
            funções desnecessárias de um sistema genérico de hotelaria.
          </p>
          <p>
            O suporte é direto comigo, presencial em Maceió para quem está na região, e sempre por
            WhatsApp para o resto do Nordeste — sem chatbot, sem fila de atendimento.
          </p>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border/60 pt-8 sm:flex-row sm:items-center">
          <a
            href={LINK_WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <MessageCircle className="size-4" />
            Falar no WhatsApp
          </a>
          <a
            href="mailto:contato@pousadaos.com.br"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <Mail className="size-4" />
            contato@pousadaos.com.br
          </a>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
