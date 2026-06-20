import type { OrigemBloqueio } from "@/lib/types";

export const origemInfo: Record<OrigemBloqueio, { label: string }> = {
  BOOKING: { label: "Booking.com" },
  AIRBNB: { label: "Airbnb" },
  OUTRO_CANAL: { label: "Outro canal" },
  MANUTENCAO: { label: "Manutenção" },
  USO_PROPRIO: { label: "Uso próprio" },
};

export const origens: { value: OrigemBloqueio; label: string }[] = [
  { value: "BOOKING", label: "Booking.com" },
  { value: "AIRBNB", label: "Airbnb" },
  { value: "OUTRO_CANAL", label: "Outro canal" },
  { value: "MANUTENCAO", label: "Manutenção" },
  { value: "USO_PROPRIO", label: "Uso próprio" },
];
