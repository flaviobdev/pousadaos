import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DivisoriaPontilhada, ListaRecursos } from "@/components/planos/plano-card-pieces";
import { formatarMoeda, formatarMoedaDetalhada } from "@/lib/mock-data";
import {
  ECONOMIA_ANUAL,
  NOME_PLANO,
  PRECO_ANUAL_EQUIVALENTE_MENSAL,
  PRECO_ANUAL_TOTAL,
  PRECO_MENSAL,
} from "@/lib/pricing";
import { linkWhatsapp } from "@/lib/whatsapp";

const LINK_MENSAL = linkWhatsapp("Olá! Quero testar o PousadaOS no plano mensal na minha pousada");
const LINK_ANUAL = linkWhatsapp("Olá! Quero testar o PousadaOS no plano anual na minha pousada");

export function PricingSection() {
  return (
    <section className="px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-xl text-center">
        <p className="text-sm font-medium tracking-wide text-primary uppercase">Preço</p>
        <h2 className="mt-3 font-heading text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
          Um plano simples, sem pegadinha
        </h2>
        <p className="mt-3 text-muted-foreground">
          Até 12 quartos e usuários ilimitados. Cancele quando quiser, sem multa.
        </p>
      </div>

      <div className="mx-auto mt-12 grid w-full max-w-3xl gap-4 sm:grid-cols-2">
        <div className="flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
          <div className="flex flex-col gap-4 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent px-6 pt-6 pb-7 sm:px-7">
            <p className="font-heading text-lg font-medium text-foreground">
              {NOME_PLANO} <span className="text-muted-foreground">— Mensal</span>
            </p>
            <p className="font-heading text-4xl font-medium tracking-tight text-foreground">
              {formatarMoeda(PRECO_MENSAL)}
              <span className="text-base font-normal text-muted-foreground"> /mês</span>
            </p>
            <p className="text-sm text-muted-foreground">Cobrado todo mês, cancele quando quiser.</p>
          </div>

          <DivisoriaPontilhada cor="border-primary/30" />
          <ListaRecursos corCheck="bg-primary/15 text-primary" />

          <div className="mt-auto px-6 pb-6 sm:px-7">
            <Button
              variant="outline"
              className="w-full"
              render={<Link href={LINK_MENSAL} target="_blank" rel="noopener noreferrer" />}
              nativeButton={false}
            >
              Testar o plano mensal
            </Button>
          </div>
        </div>

        <div className="relative flex flex-col overflow-hidden rounded-2xl border-2 border-chart-2/40 bg-card shadow-sm">
          <div className="absolute inset-x-0 top-0 h-1 bg-chart-2" />

          <div className="flex flex-col gap-4 bg-gradient-to-br from-chart-2/12 via-chart-2/5 to-transparent px-6 pt-7 pb-7 sm:px-7">
            <div className="flex items-center justify-between gap-3">
              <p className="font-heading text-lg font-medium text-foreground">
                {NOME_PLANO} <span className="text-muted-foreground">— Anual</span>
              </p>
              <Badge className="gap-1 bg-chart-2/15 text-chart-2">
                <Sparkles className="size-3" />2 meses grátis
              </Badge>
            </div>
            <div>
              <p className="font-heading text-4xl font-medium tracking-tight text-foreground">
                {formatarMoedaDetalhada(PRECO_ANUAL_EQUIVALENTE_MENSAL)}
                <span className="text-base font-normal text-muted-foreground"> /mês</span>
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Cobrado {formatarMoedaDetalhada(PRECO_ANUAL_TOTAL)} uma vez por ano
              </p>
            </div>
            <p className="text-sm font-medium text-chart-2">
              Em vez de {formatarMoeda(PRECO_MENSAL * 12)} no mensal — economia de{" "}
              {formatarMoedaDetalhada(ECONOMIA_ANUAL)}
            </p>
          </div>

          <DivisoriaPontilhada cor="border-chart-2/30" />
          <ListaRecursos corCheck="bg-chart-2/15 text-chart-2" />

          <div className="mt-auto px-6 pb-6 sm:px-7">
            <Button
              className="w-full bg-chart-2 text-white hover:bg-chart-2/90"
              render={<Link href={LINK_ANUAL} target="_blank" rel="noopener noreferrer" />}
              nativeButton={false}
            >
              Testar o plano anual
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
