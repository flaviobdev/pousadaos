import type { Reserva } from "./types";

function hojeMeiaNoite(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addDias(base: Date, dias: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + dias);
  return d;
}

export function paraISO(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function diasEntre(isoInicio: string, isoFim: string): number {
  const a = new Date(isoInicio);
  const b = new Date(isoFim);
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

export function hojeISO(): string {
  return paraISO(hojeMeiaNoite());
}

export function dataDeHoje(): Date {
  return hojeMeiaNoite();
}

export function formatarMoeda(valor: number): string {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
}

export function formatarDataCurta(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
}

export function formatarDataNumerica(iso: string): string {
  const d = new Date(iso.length > 10 ? iso : `${iso}T00:00:00`);
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

/**
 * Como formatarDataNumerica, mas para datas que representam um dia (check-in/check-out), não um
 * instante real — essas chegam da API como meia-noite UTC, então formatar no fuso local (ex.:
 * America/Sao_Paulo, UTC-3) mostraria o dia anterior. Forçar UTC lê a data exatamente como ela foi
 * gravada, sem o fuso do navegador interferir.
 */
export function formatarDataDeReferencia(iso: string): string {
  const d = new Date(iso.length > 10 ? iso : `${iso}T00:00:00Z`);
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" });
}

export function formatarMoedaDetalhada(valor: number): string {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatarDataLonga(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  });
}

export function formatarDataHoraCompleta(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatarTempoRelativo(iso: string): string {
  const data = new Date(iso);
  const agora = new Date();
  const diffMin = Math.floor((agora.getTime() - data.getTime()) / 60_000);
  const hora = data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

  if (diffMin < 1) return "agora mesmo";
  if (diffMin < 60) return `há ${diffMin} minuto${diffMin === 1 ? "" : "s"}`;

  const diffHoras = Math.floor(diffMin / 60);
  if (diffHoras < 24) return `há ${diffHoras} hora${diffHoras === 1 ? "" : "s"}`;

  if (data.toDateString() === agora.toDateString()) return `hoje às ${hora}`;

  const ontem = new Date(agora);
  ontem.setDate(ontem.getDate() - 1);
  if (data.toDateString() === ontem.toDateString()) return `ontem às ${hora}`;

  const diffDias = Math.floor(diffHoras / 24);
  if (diffDias < 7) return `há ${diffDias} dia${diffDias === 1 ? "" : "s"}`;

  return formatarDataNumerica(iso);
}

export function formatarTelefone(valor: string): string {
  const digitos = valor.replace(/\D/g, "").slice(0, 11);

  if (digitos.length <= 2) {
    return digitos.replace(/^(\d*)$/, "($1");
  }
  if (digitos.length <= 6) {
    return digitos.replace(/^(\d{2})(\d*)$/, "($1) $2");
  }
  if (digitos.length <= 10) {
    return digitos.replace(/^(\d{2})(\d{4})(\d*)$/, "($1) $2-$3");
  }
  return digitos.replace(/^(\d{2})(\d{5})(\d*)$/, "($1) $2-$3");
}

export function formatarCpf(valor: string): string {
  const digitos = valor.replace(/\D/g, "").slice(0, 11);

  if (digitos.length <= 3) return digitos;
  if (digitos.length <= 6) return digitos.replace(/^(\d{3})(\d*)$/, "$1.$2");
  if (digitos.length <= 9) return digitos.replace(/^(\d{3})(\d{3})(\d*)$/, "$1.$2.$3");
  return digitos.replace(/^(\d{3})(\d{3})(\d{3})(\d*)$/, "$1.$2.$3-$4");
}

/** Mostra só os 2 últimos dígitos do CPF — usado nas listagens, o valor completo só aparece nos detalhes do hóspede. */
export function mascararCpf(valor: string): string {
  const digitos = valor.replace(/\D/g, "");
  if (digitos.length < 11) return formatarCpf(valor);
  return `***.***.***-${digitos.slice(-2)}`;
}

export function encontrarReservaAtual(reservasList: Reserva[], quartoId: string): Reserva | undefined {
  const hojeStr = hojeISO();
  return reservasList.find(
    (res) =>
      res.quartoId === quartoId &&
      res.status === "em-andamento" &&
      res.checkIn <= hojeStr &&
      res.checkOut > hojeStr,
  );
}

const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function calcularOcupacaoUltimosDias(
  reservasList: Reserva[],
  totalQuartos: number,
): { dia: string; taxa: number }[] {
  const hoje = hojeMeiaNoite();
  const hojeStr = paraISO(hoje);
  return Array.from({ length: 14 }, (_, i) => {
    const dia = addDias(hoje, i - 13);
    const diaISO = paraISO(dia);
    const ocupados =
      totalQuartos === 0
        ? 0
        : new Set(
            reservasList
              .filter((res) => res.status !== "cancelada" && res.checkIn <= diaISO && res.checkOut > diaISO)
              .map((res) => res.quartoId),
          ).size;
    const taxa = totalQuartos > 0 ? Math.round((ocupados / totalQuartos) * 100) : 0;
    return { dia: diaISO === hojeStr ? "Hoje" : DIAS_SEMANA[dia.getDay()], taxa };
  });
}
