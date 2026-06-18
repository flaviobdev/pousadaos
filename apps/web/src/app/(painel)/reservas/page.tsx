import Link from "next/link";
import { CirclePlus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ReservationCalendar } from "@/components/reservas/reservation-calendar";
import { Button } from "@/components/ui/button";
import { getQuartos, getReservas } from "@/lib/api";

export default async function ReservasPage() {
  const [quartos, reservas] = await Promise.all([getQuartos(), getReservas()]);

  return (
    <div>
      <PageHeader
        title="Calendário de reservas"
        description="Veja quem está hospedado e o que vem por aí, quarto a quarto."
        action={
          <Button render={<Link href="/reservas/nova" />} nativeButton={false}>
            <CirclePlus />
            Nova reserva
          </Button>
        }
      />
      <ReservationCalendar quartos={quartos} reservas={reservas} />
    </div>
  );
}
