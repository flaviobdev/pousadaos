"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getPousada } from "@/lib/api";
import { formatarMoeda } from "@/lib/mock-data";
import type { Pousada } from "@/lib/types";

const NOME_PLANO = "PousadaOS";
const PRECO_PLANO = 97;
const RECURSOS_PLANO = [
  "Quartos ilimitados",
  "Usuários ilimitados",
  "Calendário de reservas",
  "Gestão de hóspedes",
  "Integração com WhatsApp",
  "Suporte direto comigo",
];

const NUMERO_SUPORTE = "5582991304260";
const MENSAGEM_SUPORTE = "Olá! Preciso de ajuda com meu plano no PousadaOS";
const LINK_SUPORTE = `https://wa.me/${NUMERO_SUPORTE}?text=${encodeURIComponent(MENSAGEM_SUPORTE)}`;

function proximaCobranca(): string {
  const hoje = new Date();
  const proximoMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 1);
  return proximoMes.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
}

export default function ConfiguracoesPlanoPage() {
  const [pousada, setPousada] = useState<Pousada | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    getPousada()
      .then(setPousada)
      .catch(() => toast.error("Não foi possível carregar o plano da pousada."))
      .finally(() => setCarregando(false));
  }, []);

  if (carregando) {
    return <p className="text-sm text-muted-foreground">Carregando plano...</p>;
  }

  if (!pousada) {
    return <p className="text-sm text-muted-foreground">Não foi possível carregar o plano.</p>;
  }

  return (
    <div className="flex flex-col gap-3 pb-10">
      <div className="mx-auto w-full max-w-lg overflow-hidden rounded-2xl border border-primary/25 bg-card shadow-sm">
        <div className="flex flex-col gap-4 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent px-6 pt-6 pb-7 sm:px-8">
          <div className="flex items-center justify-between gap-3">
            <p className="font-heading text-xl font-medium text-foreground">{NOME_PLANO}</p>
            <Badge className="bg-primary text-primary-foreground">Seu plano atual</Badge>
          </div>
          <p className="text-sm text-muted-foreground">Tudo que sua pousada precisa, em um plano só.</p>
          <p className="font-heading text-4xl font-medium tracking-tight text-foreground">
            {formatarMoeda(PRECO_PLANO)}
            <span className="text-base font-normal text-muted-foreground"> /mês</span>
          </p>
        </div>

        <div
          className="border-t border-dashed border-primary/30"
          style={{
            maskImage:
              "radial-gradient(circle 7px at 0 0, transparent 98%, black 100%), radial-gradient(circle 7px at 100% 0, transparent 98%, black 100%)",
          }}
        />

        <ul className="grid grid-cols-1 gap-x-6 gap-y-3 px-6 py-6 sm:grid-cols-2 sm:px-8">
          {RECURSOS_PLANO.map((recurso) => (
            <li key={recurso} className="flex items-start gap-2.5 text-sm text-foreground/80">
              <span className="mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                <Check className="size-3" />
              </span>
              {recurso}
            </li>
          ))}
        </ul>
      </div>

      <p className="mx-auto max-w-md text-center text-xs text-muted-foreground">
        Em breve teremos planos adicionais para pousadas maiores e redes de hospedagem. Por enquanto, um
        plano simples para todos.
      </p>

      <div className="mx-auto mt-3 w-full max-w-lg rounded-2xl border border-border/70 bg-card p-6 sm:p-8">
        <p className="font-heading text-lg font-medium text-foreground">Pagamento</p>
        <div className="mt-4 flex flex-col gap-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Plano atual</span>
            <span className="font-medium text-foreground">{NOME_PLANO}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Valor mensal</span>
            <span className="font-medium text-foreground">{formatarMoeda(PRECO_PLANO)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Próxima cobrança</span>
            <span className="font-medium text-foreground">{proximaCobranca()}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Forma de pagamento</span>
            <span className="font-medium text-foreground">Nenhuma cadastrada</span>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <Button
            variant="outline"
            nativeButton={false}
            render={<a href={LINK_SUPORTE} target="_blank" rel="noopener noreferrer" />}
          >
            Falar com o suporte
          </Button>
        </div>
      </div>
    </div>
  );
}
