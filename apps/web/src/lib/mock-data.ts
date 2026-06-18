import type { Quarto, Reserva } from "./types";

const HOJE = new Date();
HOJE.setHours(0, 0, 0, 0);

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
  return paraISO(HOJE);
}

export function dataDeHoje(): Date {
  return new Date(HOJE);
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

export function formatarDataLonga(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  });
}

export const quartos: Quarto[] = [
  {
    id: "q1",
    nome: "Coqueiro 01",
    categoria: "Standard",
    capacidade: 2,
    diaria: 220,
    status: "ocupado",
    comodidades: ["Ventilador", "Rede na varanda", "Frigobar"],
  },
  {
    id: "q2",
    nome: "Coqueiro 02",
    categoria: "Standard",
    capacidade: 2,
    diaria: 220,
    status: "limpeza",
    comodidades: ["Ventilador", "Rede na varanda", "Frigobar"],
  },
  {
    id: "q3",
    nome: "Jangada 01",
    categoria: "Standard",
    capacidade: 3,
    diaria: 250,
    status: "ocupado",
    comodidades: ["Ar-condicionado", "Frigobar", "Berço sob consulta"],
  },
  {
    id: "q4",
    nome: "Jangada 02",
    categoria: "Standard",
    capacidade: 3,
    diaria: 250,
    status: "limpeza",
    comodidades: ["Ar-condicionado", "Frigobar"],
  },
  {
    id: "q5",
    nome: "Mangaba 01",
    categoria: "Standard",
    capacidade: 2,
    diaria: 230,
    status: "ocupado",
    comodidades: ["Ar-condicionado", "Vista para o jardim"],
  },
  {
    id: "q6",
    nome: "Maresia 01",
    categoria: "Luxo",
    capacidade: 2,
    diaria: 380,
    status: "ocupado",
    comodidades: ["Vista mar", "Banheira", "Ar-condicionado"],
  },
  {
    id: "q7",
    nome: "Maresia 02",
    categoria: "Luxo",
    capacidade: 4,
    diaria: 420,
    status: "manutencao",
    comodidades: ["Vista mar", "Varanda ampla", "Ar-condicionado"],
  },
  {
    id: "q8",
    nome: "Sirizal 01",
    categoria: "Luxo",
    capacidade: 2,
    diaria: 390,
    status: "livre",
    comodidades: ["Vista mar", "Rede", "Ar-condicionado"],
  },
  {
    id: "q9",
    nome: "Dunas 01",
    categoria: "Suíte Master",
    capacidade: 4,
    diaria: 580,
    status: "ocupado",
    comodidades: ["Piscina privativa", "Vista mar", "Cozinha americana"],
  },
  {
    id: "q10",
    nome: "Farol",
    categoria: "Suíte Master",
    capacidade: 2,
    diaria: 650,
    status: "livre",
    comodidades: ["Terraço privativo", "Vista 360°", "Banheira de hidro"],
  },
];

function r(
  id: string,
  quartoId: string,
  hospede: string,
  telefone: string,
  numHospedes: number,
  checkInOffset: number,
  checkOutOffset: number,
  valorTotal: number,
  statusPagamento: Reserva["statusPagamento"],
  status: Reserva["status"],
  canal: Reserva["canal"],
  observacoes?: string,
): Reserva {
  return {
    id,
    quartoId,
    hospede,
    telefone,
    numHospedes,
    checkIn: paraISO(addDias(HOJE, checkInOffset)),
    checkOut: paraISO(addDias(HOJE, checkOutOffset)),
    valorTotal,
    statusPagamento,
    status,
    canal,
    observacoes,
  };
}

export const reservas: Reserva[] = [
  r("r1", "q1", "Joana Albuquerque", "(81) 9 8123-4455", 2, -2, 1, 660, "pago", "em-andamento", "booking"),
  r("r2", "q1", "Renato Tavares", "(81) 9 9456-1122", 2, 2, 5, 660, "parcial", "confirmada", "direto"),
  r("r3", "q2", "Beatriz Nogueira", "(85) 9 9876-1230", 1, -5, 0, 1100, "pago", "finalizada", "airbnb"),
  r("r4", "q2", "Carlos Eduardo Lima", "(85) 9 8222-7781", 2, 3, 5, 440, "pendente", "confirmada", "whatsapp"),
  r("r5", "q3", "Marina Sales Costa", "(83) 9 9711-4480", 3, -1, 3, 1000, "pago", "em-andamento", "direto"),
  r("r6", "q3", "Fábio Henrique Souza", "(83) 9 8654-9090", 2, 4, 6, 500, "pendente", "confirmada", "booking"),
  r("r7", "q4", "Larissa Pontes", "(84) 9 9345-2210", 2, -4, 0, 1000, "pago", "finalizada", "direto"),
  r("r8", "q5", "Pedro Henrique Araújo", "(84) 9 8911-6633", 2, 0, 2, 460, "parcial", "em-andamento", "whatsapp"),
  r("r9", "q6", "Camila Dantas Ferreira", "(82) 9 9223-5567", 2, -3, 2, 1900, "pago", "em-andamento", "booking"),
  r("r10", "q6", "Diego Martins", "(82) 9 8777-3344", 2, 3, 5, 760, "pendente", "confirmada", "direto"),
  r("r11", "q7", "Aline Cordeiro Brito", "(79) 9 9654-8821", 4, 5, 8, 1260, "parcial", "confirmada", "airbnb"),
  r("r12", "q8", "Thiago Moreira", "(79) 9 8332-1190", 2, -6, -1, 1950, "pago", "finalizada", "direto"),
  r("r13", "q9", "Vanessa Lopes Andrade", "(98) 9 9112-4456", 4, 0, 4, 2320, "pago", "em-andamento", "booking"),
  r("r14", "q9", "Rodrigo Castro Mendes", "(98) 9 8556-7723", 3, 5, 7, 1160, "pendente", "confirmada", "whatsapp"),
  r("r15", "q10", "Patrícia Vieira Rocha", "(86) 9 9445-7790", 2, 1, 3, 1300, "parcial", "confirmada", "direto"),
  r("r16", "q10", "Eduardo Barros Cavalcanti", "(86) 9 8221-9981", 2, -9, -6, 1950, "pago", "finalizada", "booking"),
];

export function getQuartoPorId(id: string): Quarto | undefined {
  return quartos.find((q) => q.id === id);
}

export function getReservasPorQuarto(quartoId: string): Reserva[] {
  return reservas
    .filter((res) => res.quartoId === quartoId)
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn));
}

export function getReservaAtualDoQuarto(quartoId: string): Reserva | undefined {
  const hojeStr = hojeISO();
  return reservas.find(
    (res) =>
      res.quartoId === quartoId &&
      res.status === "em-andamento" &&
      res.checkIn <= hojeStr &&
      res.checkOut > hojeStr,
  );
}

export function getResumoDashboard() {
  const hojeStr = hojeISO();
  const totalQuartos = quartos.length;
  const ocupados = quartos.filter((q) => q.status === "ocupado").length;
  const taxaOcupacao = Math.round((ocupados / totalQuartos) * 100);

  const entradasHoje = reservas.filter((res) => res.checkIn === hojeStr && res.status !== "cancelada");
  const saidasHoje = reservas.filter((res) => res.checkOut === hojeStr && res.status !== "cancelada");

  const inicioMes = new Date(HOJE.getFullYear(), HOJE.getMonth(), 1);
  const fimMes = new Date(HOJE.getFullYear(), HOJE.getMonth() + 1, 0);
  const inicioMesISO = paraISO(inicioMes);
  const fimMesISO = paraISO(fimMes);

  const receitaMes = reservas
    .filter(
      (res) =>
        res.status !== "cancelada" &&
        res.checkIn >= inicioMesISO &&
        res.checkIn <= fimMesISO,
    )
    .reduce((soma, res) => soma + res.valorTotal, 0);

  const pendentes = reservas.filter(
    (res) => res.statusPagamento !== "pago" && res.status !== "cancelada",
  ).length;

  return {
    totalQuartos,
    ocupados,
    livres: quartos.filter((q) => q.status === "livre").length,
    limpeza: quartos.filter((q) => q.status === "limpeza").length,
    manutencao: quartos.filter((q) => q.status === "manutencao").length,
    taxaOcupacao,
    entradasHoje,
    saidasHoje,
    receitaMes,
    pendentes,
  };
}

export const ocupacaoUltimosDias = [
  { dia: "Seg", taxa: 62 },
  { dia: "Ter", taxa: 58 },
  { dia: "Qua", taxa: 65 },
  { dia: "Qui", taxa: 70 },
  { dia: "Sex", taxa: 88 },
  { dia: "Sáb", taxa: 95 },
  { dia: "Dom", taxa: 90 },
  { dia: "Seg", taxa: 60 },
  { dia: "Ter", taxa: 55 },
  { dia: "Qua", taxa: 64 },
  { dia: "Qui", taxa: 72 },
  { dia: "Sex", taxa: 85 },
  { dia: "Sáb", taxa: 92 },
  { dia: "Hoje", taxa: 50 },
];
