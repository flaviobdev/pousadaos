"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import { WhatsappConnectionCard } from "@/components/configuracoes/whatsapp-connection-card";
import { WhatsappAutoSendCard } from "@/components/configuracoes/whatsapp-auto-send-card";
import type { StatusInstanciaWhatsapp } from "@/lib/types";

export default function ConfiguracoesWhatsappPage() {
  const [statusConexao, setStatusConexao] = useState<StatusInstanciaWhatsapp | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <WhatsappConnectionCard onStatusChange={setStatusConexao} />
      <WhatsappAutoSendCard statusConexao={statusConexao} />

      <p className="flex max-w-2xl items-start gap-1.5 text-xs text-muted-foreground">
        <Info className="mt-0.5 size-3.5 shrink-0" />
        A integração com WhatsApp está em fase beta e pode apresentar instabilidades ocasionais. O restante do
        sistema funciona normalmente mesmo se o WhatsApp ficar indisponível.
      </p>
    </div>
  );
}
