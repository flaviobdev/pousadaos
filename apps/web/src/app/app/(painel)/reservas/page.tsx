import { cookies } from "next/headers";
import { ReservasPageClient } from "@/components/reservas/reservas-page-client";
import { getBloqueiosExternos, getQuartos, getReservas, TOKEN_COOKIE } from "@/lib/api";

export default async function ReservasPage() {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  const [quartos, reservasResponse, bloqueios] = await Promise.all([
    getQuartos(token),
    getReservas(token),
    getBloqueiosExternos(undefined, token),
  ]);

  return (
    <ReservasPageClient quartos={quartos} reservas={reservasResponse.data} bloqueiosIniciais={bloqueios} />
  );
}
