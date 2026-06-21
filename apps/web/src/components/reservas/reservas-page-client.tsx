"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CirclePlus, LockKeyhole } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { BloqueioFormDialog } from "@/components/bloqueios/bloqueio-form-dialog";
import { ReservasViewSwitcher } from "./reservas-view-switcher";
import { getPousada, getWhatsappStatus } from "@/lib/api";
import type { BloqueioExterno, Pousada, Quarto, Reserva, StatusInstanciaWhatsapp } from "@/lib/types";

export function ReservasPageClient({
  quartos,
  reservas: reservasIniciais,
  bloqueiosIniciais,
}: {
  quartos: Quarto[];
  reservas: Reserva[];
  bloqueiosIniciais: BloqueioExterno[];
}) {
  const [reservas, setReservas] = useState(reservasIniciais);
  const [bloqueios, setBloqueios] = useState(bloqueiosIniciais);
  const [dialogBloqueioAberto, setDialogBloqueioAberto] = useState(false);
  const [pousada, setPousada] = useState<Pousada | null>(null);
  const [whatsappStatus, setWhatsappStatus] = useState<StatusInstanciaWhatsapp | null>(null);

  useEffect(() => {
    getPousada().then(setPousada).catch(() => {});
    getWhatsappStatus().then(setWhatsappStatus).catch(() => {});
  }, []);

  function handleBloqueioCriado(bloqueio: BloqueioExterno) {
    setBloqueios((atual) => [...atual, bloqueio]);
  }

  function handleBloqueioRemovido(id: string) {
    setBloqueios((atual) => atual.filter((b) => b.id !== id));
  }

  function handleReservaAtualizada(reserva: Reserva) {
    setReservas((atual) => atual.map((r) => (r.id === reserva.id ? reserva : r)));
  }

  return (
    <div>
      <PageHeader
        title="Reservas"
        description="Veja quem está hospedado e o que vem por aí — no calendário ou em lista."
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setDialogBloqueioAberto(true)}>
              <LockKeyhole />
              Bloquear data (canal externo)
            </Button>
            <Button render={<Link href="/app/reservas/nova" />} nativeButton={false}>
              <CirclePlus />
              Nova reserva
            </Button>
          </div>
        }
      />
      <ReservasViewSwitcher
        quartos={quartos}
        reservas={reservas}
        bloqueios={bloqueios}
        pousada={pousada}
        whatsappStatus={whatsappStatus}
        onBloqueioRemovido={handleBloqueioRemovido}
        onReservaAtualizada={handleReservaAtualizada}
      />

      <BloqueioFormDialog
        open={dialogBloqueioAberto}
        onOpenChange={setDialogBloqueioAberto}
        quartos={quartos}
        onSalvo={handleBloqueioCriado}
      />
    </div>
  );
}
