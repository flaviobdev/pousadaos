// ⚠️ ATENÇÃO — SEED DE DEMONSTRAÇÃO COMERCIAL
//
// Este script APAGA TODOS OS DADOS de todas as tabelas (reservas, bloqueios,
// pagamentos, hóspedes, quartos, usuários e pousadas) antes de recriar a
// "Pousada Vento do Mar" com dados fictícios "vivos", usados nas reuniões de
// venda com pousadeiros (demonstração do produto).
//
// Rode isso SOMENTE em:
//   - banco local de desenvolvimento, ou
//   - banco de demonstração/vendas dedicado (ex.: instância no Railway usada
//     exclusivamente para apresentar o produto a clientes em potencial).
//
// NUNCA rode este seed contra um banco que já tenha dados de clientes reais —
// ele não filtra por pousada, é um reset completo do banco de dados.
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaMariaDb(process.env.DATABASE_URL ?? ""),
});

function diasApartirDeHoje(dias: number): Date {
  const data = new Date();
  data.setHours(12, 0, 0, 0);
  data.setDate(data.getDate() + dias);
  return data;
}

function arredondar(valor: number): number {
  return Math.round(valor * 100) / 100;
}

type ChaveQuarto =
  | "coqueiro"
  | "jangada"
  | "mangaba"
  | "maresia"
  | "sirizal"
  | "dunas"
  | "farol"
  | "falesia"
  | "coral";

interface ReservaSeed {
  hospedeIdx: number;
  quarto: ChaveQuarto;
  entradaDias: number;
  saidaDias: number;
  status: "CONFIRMADA" | "HOSPEDADO" | "FINALIZADA" | "CANCELADA";
  canal: "DIRETO" | "BOOKING" | "AIRBNB" | "WHATSAPP" | "TELEFONE" | "OUTRO";
  numeroHospedes: number;
  sinalPago: boolean;
  restantePago: boolean;
  prazoSinalDias?: number;
  observacoes?: string;
}

async function main() {
  // Reset completo — ordem respeita as foreign keys (mais dependentes primeiro).
  await prisma.reserva.deleteMany();
  await prisma.bloqueioExterno.deleteMany();
  await prisma.pagamentos.deleteMany();
  await prisma.hospede.deleteMany();
  await prisma.quarto.deleteMany();
  await prisma.usuario.deleteMany();
  await prisma.pousada.deleteMany();

  const pousada = await prisma.pousada.create({
    data: {
      nome: "Pousada Vento do Mar",
      slug: "pousada-vento-do-mar",
      email: "contato@pousadaventodomar.com.br",
      telefone: "(82) 3033-4521",
      cidade: "Maceió",
      estado: "AL",
      cep: "57035-180",
      endereco: "Rua Engenheiro Mário de Gusmão, 540 - Jatiúca",
      whatsappNumero: "(82) 99876-5432",
      chavePix: "financeiro@pousadaventodomar.com.br",
      nomeFavorecidoPix: "Pousada Vento do Mar LTDA",
    },
  });

  const senhaHash = await bcrypt.hash("demo123", 10);

  const admin = await prisma.usuario.create({
    data: {
      nome: "Carlos Andrade",
      email: "admin@pousadaventodomar.com.br",
      senhaHash,
      role: "ADMIN",
      ativo: true,
      pousadaId: pousada.id,
    },
  });

  await prisma.usuario.create({
    data: {
      nome: "Juliana Ramos",
      email: "recepcao@pousadaventodomar.com.br",
      senhaHash,
      role: "RECEPCIONISTA",
      ativo: true,
      pousadaId: pousada.id,
    },
  });

  // Quartos — 9 unidades temáticas costeiras, variando tipo, capacidade e tarifa.
  const quartosCriados = await Promise.all([
    prisma.quarto.create({
      data: {
        nome: "Quarto Coqueiro",
        descricao: "Quarto aconchegante de entrada, ideal para casais.",
        tipo: "STANDARD",
        capacidade: 2,
        precoBaixaTemporada: 230,
        status: "LIVRE",
        amenidades: ["Wi-Fi", "Ar-condicionado", "Frigobar"],
        pousadaId: pousada.id,
      },
    }),
    prisma.quarto.create({
      data: {
        nome: "Quarto Jangada",
        descricao: "Quarto com varanda voltada para o jardim interno.",
        tipo: "STANDARD",
        capacidade: 2,
        precoBaixaTemporada: 260,
        status: "OCUPADO",
        amenidades: ["Wi-Fi", "Ar-condicionado", "Varanda ampla"],
        pousadaId: pousada.id,
      },
    }),
    prisma.quarto.create({
      data: {
        nome: "Quarto Mangaba",
        descricao: "Quarto espaçoso, bom para famílias pequenas.",
        tipo: "STANDARD",
        capacidade: 3,
        precoBaixaTemporada: 250,
        status: "LIVRE",
        amenidades: ["Wi-Fi", "Ar-condicionado", "Frigobar", "Rede na varanda"],
        pousadaId: pousada.id,
      },
    }),
    prisma.quarto.create({
      data: {
        nome: "Suíte Maresia",
        descricao: "Suíte com vista parcial para o mar e varanda privativa.",
        tipo: "LUXO",
        capacidade: 3,
        precoBaixaTemporada: 380,
        status: "OCUPADO",
        amenidades: ["Wi-Fi", "Ar-condicionado", "Vista mar", "Frigobar"],
        pousadaId: pousada.id,
      },
    }),
    prisma.quarto.create({
      data: {
        nome: "Quarto Sirizal",
        descricao: "Quarto amplo com cozinha americana, ótimo para estadas longas.",
        tipo: "STANDARD",
        capacidade: 4,
        precoBaixaTemporada: 300,
        status: "LIMPEZA",
        amenidades: ["Wi-Fi", "Ar-condicionado", "Cozinha americana"],
        pousadaId: pousada.id,
      },
    }),
    prisma.quarto.create({
      data: {
        nome: "Suíte Dunas",
        descricao: "Suíte com banheira e vista para as dunas da praia.",
        tipo: "LUXO",
        capacidade: 3,
        precoBaixaTemporada: 420,
        status: "OCUPADO",
        amenidades: ["Wi-Fi", "Ar-condicionado", "Vista mar", "Banheira"],
        pousadaId: pousada.id,
      },
    }),
    prisma.quarto.create({
      data: {
        nome: "Suíte Master Farol",
        descricao: "Nossa suíte mais completa, com piscina privativa.",
        tipo: "SUITE_MASTER",
        capacidade: 4,
        precoBaixaTemporada: 580,
        status: "OCUPADO",
        amenidades: ["Wi-Fi", "Ar-condicionado", "Vista mar", "Piscina privativa", "Banheira"],
        pousadaId: pousada.id,
      },
    }),
    prisma.quarto.create({
      data: {
        nome: "Suíte Falésia",
        descricao: "Suíte ampla em reforma — pintura e troca de mobiliário.",
        tipo: "SUITE_MASTER",
        capacidade: 4,
        precoBaixaTemporada: 540,
        status: "MANUTENCAO",
        amenidades: ["Wi-Fi", "Ar-condicionado", "Vista mar", "Varanda ampla"],
        pousadaId: pousada.id,
      },
    }),
    prisma.quarto.create({
      data: {
        nome: "Quarto Coral",
        descricao: "Quarto compacto, em manutenção elétrica preventiva.",
        tipo: "STANDARD",
        capacidade: 2,
        precoBaixaTemporada: 220,
        status: "MANUTENCAO",
        amenidades: ["Wi-Fi", "Ar-condicionado", "Frigobar"],
        pousadaId: pousada.id,
      },
    }),
  ]);

  const quartosPorChave: Record<ChaveQuarto, { id: string; preco: number }> = {
    coqueiro: { id: quartosCriados[0].id, preco: quartosCriados[0].precoBaixaTemporada.toNumber() },
    jangada: { id: quartosCriados[1].id, preco: quartosCriados[1].precoBaixaTemporada.toNumber() },
    mangaba: { id: quartosCriados[2].id, preco: quartosCriados[2].precoBaixaTemporada.toNumber() },
    maresia: { id: quartosCriados[3].id, preco: quartosCriados[3].precoBaixaTemporada.toNumber() },
    sirizal: { id: quartosCriados[4].id, preco: quartosCriados[4].precoBaixaTemporada.toNumber() },
    dunas: { id: quartosCriados[5].id, preco: quartosCriados[5].precoBaixaTemporada.toNumber() },
    farol: { id: quartosCriados[6].id, preco: quartosCriados[6].precoBaixaTemporada.toNumber() },
    falesia: { id: quartosCriados[7].id, preco: quartosCriados[7].precoBaixaTemporada.toNumber() },
    coral: { id: quartosCriados[8].id, preco: quartosCriados[8].precoBaixaTemporada.toNumber() },
  };

  // Hóspedes — 14 pessoas com nomes, telefones e CPFs variados; nem todos com email.
  const hospedesSeed = [
    { nome: "Ana Beatriz Souza", telefone: "(82) 98711-2345", email: "ana.souza@gmail.com", cpf: "123.456.789-01" },
    { nome: "Marcos Vinícius Pereira", telefone: "(82) 99654-7821", email: "marcos.pereira@hotmail.com", cpf: "234.567.891-02" },
    { nome: "Juliana Cardoso Mendes", telefone: "(82) 98123-4567", email: "", cpf: "345.678.912-03" },
    { nome: "Rafael Augusto Lima", telefone: "(82) 99887-6543", email: "rafael.lima@outlook.com", cpf: null },
    { nome: "Camila Fernandes Rocha", telefone: "(82) 98234-5566", email: "camila.rocha@gmail.com", cpf: "456.789.123-04" },
    {
      nome: "Bruno Henrique Castro",
      telefone: "(82) 99345-1122",
      email: "",
      cpf: "567.891.234-05",
      observacoes: "Alérgico a frutos do mar — avisar o restaurante parceiro.",
    },
    { nome: "Larissa Almeida Teixeira", telefone: "(82) 98456-7788", email: "larissa.teixeira@gmail.com", cpf: null },
    { nome: "Diego Santos Barbosa", telefone: "(82) 99567-3344", email: "diego.barbosa@yahoo.com", cpf: "678.912.345-06" },
    { nome: "Patrícia Gomes Ribeiro", telefone: "(82) 98678-9900", email: "", cpf: "789.123.456-07" },
    { nome: "Eduardo Nascimento Farias", telefone: "(82) 99789-1234", email: "eduardo.farias@gmail.com", cpf: "891.234.567-08" },
    {
      nome: "Fernanda Costa Martins",
      telefone: "(82) 98890-2345",
      email: "fernanda.martins@hotmail.com",
      cpf: null,
      observacoes: "Cliente recorrente — sempre prefere quartos mais silenciosos.",
    },
    { nome: "Thiago Moreira Azevedo", telefone: "(82) 99901-3456", email: "", cpf: "912.345.678-09" },
    { nome: "Renata Dias Carvalho", telefone: "(82) 98012-4567", email: "renata.carvalho@gmail.com", cpf: "102.345.678-10" },
    { nome: "Felipe Araújo Monteiro", telefone: "(82) 99123-5678", email: "felipe.monteiro@gmail.com", cpf: "213.456.789-11" },
  ];

  const hospedesCriados = await Promise.all(
    hospedesSeed.map((h) =>
      prisma.hospede.create({
        data: {
          nome: h.nome,
          telefone: h.telefone,
          email: h.email,
          cpf: h.cpf,
          observacoes: h.observacoes,
          pousadaId: pousada.id,
        },
      }),
    ),
  );

  // Reservas — Grupo A (passadas/finalizadas), Grupo B (hospedados agora) e
  // Grupo C (futuras), pensadas para popular Painel do Dia, Financeiro e o
  // alerta anti-overbooking durante a demonstração.
  const reservasSeed: ReservaSeed[] = [
    // Grupo A — finalizadas, últimos 30-45 dias, tudo pago.
    { hospedeIdx: 0, quarto: "coqueiro", entradaDias: -33, saidaDias: -30, status: "FINALIZADA", canal: "DIRETO", numeroHospedes: 2, sinalPago: true, restantePago: true },
    { hospedeIdx: 1, quarto: "mangaba", entradaDias: -34, saidaDias: -32, status: "FINALIZADA", canal: "BOOKING", numeroHospedes: 2, sinalPago: true, restantePago: true },
    { hospedeIdx: 2, quarto: "dunas", entradaDias: -39, saidaDias: -35, status: "FINALIZADA", canal: "AIRBNB", numeroHospedes: 2, sinalPago: true, restantePago: true },
    { hospedeIdx: 3, quarto: "sirizal", entradaDias: -39, saidaDias: -36, status: "FINALIZADA", canal: "WHATSAPP", numeroHospedes: 1, sinalPago: true, restantePago: true },
    { hospedeIdx: 4, quarto: "maresia", entradaDias: -40, saidaDias: -38, status: "FINALIZADA", canal: "TELEFONE", numeroHospedes: 2, sinalPago: true, restantePago: true },
    { hospedeIdx: 5, quarto: "farol", entradaDias: -45, saidaDias: -40, status: "FINALIZADA", canal: "DIRETO", numeroHospedes: 4, sinalPago: true, restantePago: true, observacoes: "Grupo de amigos celebrando aniversário — primeira vez na pousada." },
    { hospedeIdx: 6, quarto: "jangada", entradaDias: -43, saidaDias: -41, status: "FINALIZADA", canal: "BOOKING", numeroHospedes: 2, sinalPago: true, restantePago: true },
    { hospedeIdx: 7, quarto: "coqueiro", entradaDias: -45, saidaDias: -43, status: "FINALIZADA", canal: "AIRBNB", numeroHospedes: 1, sinalPago: true, restantePago: true },
    { hospedeIdx: 8, quarto: "mangaba", entradaDias: -45, saidaDias: -44, status: "FINALIZADA", canal: "WHATSAPP", numeroHospedes: 2, sinalPago: true, restantePago: true },

    // Grupo B — hospedados agora.
    { hospedeIdx: 9, quarto: "jangada", entradaDias: -2, saidaDias: 2, status: "HOSPEDADO", canal: "BOOKING", numeroHospedes: 2, sinalPago: true, restantePago: false },
    { hospedeIdx: 10, quarto: "maresia", entradaDias: -1, saidaDias: 3, status: "HOSPEDADO", canal: "DIRETO", numeroHospedes: 3, sinalPago: true, restantePago: true },
    { hospedeIdx: 11, quarto: "dunas", entradaDias: -3, saidaDias: 1, status: "HOSPEDADO", canal: "AIRBNB", numeroHospedes: 2, sinalPago: true, restantePago: false },
    { hospedeIdx: 12, quarto: "farol", entradaDias: -1, saidaDias: 5, status: "HOSPEDADO", canal: "WHATSAPP", numeroHospedes: 4, sinalPago: true, restantePago: true, observacoes: "Lua de mel — decoração especial solicitada na chegada." },

    // Grupo C — futuras (próximos 20 dias).
    { hospedeIdx: 13, quarto: "coqueiro", entradaDias: 0, saidaDias: 3, status: "CONFIRMADA", canal: "DIRETO", numeroHospedes: 1, sinalPago: true, restantePago: false },
    { hospedeIdx: 1, quarto: "mangaba", entradaDias: 0, saidaDias: 2, status: "CONFIRMADA", canal: "WHATSAPP", numeroHospedes: 2, sinalPago: true, restantePago: true },
    { hospedeIdx: 2, quarto: "sirizal", entradaDias: -2, saidaDias: 0, status: "CONFIRMADA", canal: "BOOKING", numeroHospedes: 2, sinalPago: true, restantePago: true },
    { hospedeIdx: 3, quarto: "jangada", entradaDias: 4, saidaDias: 7, status: "CONFIRMADA", canal: "AIRBNB", numeroHospedes: 2, sinalPago: false, restantePago: false, prazoSinalDias: 1 },
    { hospedeIdx: 4, quarto: "maresia", entradaDias: 6, saidaDias: 9, status: "CONFIRMADA", canal: "TELEFONE", numeroHospedes: 3, sinalPago: false, restantePago: false, prazoSinalDias: 2 },
    { hospedeIdx: 5, quarto: "dunas", entradaDias: 8, saidaDias: 11, status: "CONFIRMADA", canal: "BOOKING", numeroHospedes: 2, sinalPago: false, restantePago: false, prazoSinalDias: 1 },
    { hospedeIdx: 6, quarto: "farol", entradaDias: 12, saidaDias: 15, status: "CONFIRMADA", canal: "DIRETO", numeroHospedes: 4, sinalPago: false, restantePago: false, prazoSinalDias: -3, observacoes: "Solicitou berço para bebê." },
  ];

  const formasPagamento = ["PIX", "Cartão de crédito"];

  const reservasData = reservasSeed.map((seed, indice) => {
    const { id: quartoId, preco } = quartosPorChave[seed.quarto];
    const hospedeId = hospedesCriados[seed.hospedeIdx].id;
    const noites = seed.saidaDias - seed.entradaDias;
    const valorTotal = arredondar(preco * noites);
    const valorSinal = arredondar(valorTotal * 0.3);
    const valorRestante = arredondar(valorTotal - valorSinal);

    const pagamento: "PAGO" | "PAGO_PARCIAL" | "PENDENTE" = seed.sinalPago && seed.restantePago
      ? "PAGO"
      : seed.sinalPago
        ? "PAGO_PARCIAL"
        : "PENDENTE";
    const valorPago = seed.sinalPago && seed.restantePago ? valorTotal : seed.sinalPago ? valorSinal : null;

    const prazoSinalDias = seed.prazoSinalDias ?? seed.entradaDias - 5;
    const formaPagamento = formasPagamento[indice % formasPagamento.length];

    return {
      pousadaId: pousada.id,
      quartoId,
      hospedeId,
      dataEntrada: diasApartirDeHoje(seed.entradaDias),
      dataSaida: diasApartirDeHoje(seed.saidaDias),
      numeroHospedes: seed.numeroHospedes,
      status: seed.status,
      canal: seed.canal,
      pagamento,
      valorTotal,
      valorPago,
      observacoes: seed.observacoes,
      valorSinal,
      sinalPago: seed.sinalPago,
      dataPagamentoSinal: seed.sinalPago ? diasApartirDeHoje(Math.min(seed.entradaDias - 2, 0)) : null,
      prazoSinal: diasApartirDeHoje(prazoSinalDias),
      valorRestante,
      restantePago: seed.restantePago,
      dataPagamentoRestante: seed.restantePago
        ? diasApartirDeHoje(seed.saidaDias > 0 ? 0 : seed.saidaDias)
        : null,
      formaPagamentoSinal: seed.sinalPago ? formaPagamento : null,
      formaPagamentoRestante: seed.restantePago ? formaPagamento : null,
    };
  });

  await prisma.reserva.createMany({ data: reservasData });

  // Bloqueios externos — conflitam de propósito com reservas do Grupo C, para
  // disparar o alerta anti-overbooking na demonstração (Nova Reserva/Calendário).
  await prisma.bloqueioExterno.createMany({
    data: [
      {
        quartoId: quartosPorChave.jangada.id,
        pousadaId: pousada.id,
        dataInicio: diasApartirDeHoje(5),
        dataFim: diasApartirDeHoje(6),
        origem: "BOOKING",
        observacao: "Reserva sincronizada via Booking.com — bloqueio automático de disponibilidade.",
        criadoPor: admin.id,
      },
      {
        quartoId: quartosPorChave.maresia.id,
        pousadaId: pousada.id,
        dataInicio: diasApartirDeHoje(7),
        dataFim: diasApartirDeHoje(8),
        origem: "AIRBNB",
        observacao: "Bloqueio sincronizado do Airbnb.",
        criadoPor: admin.id,
      },
      {
        quartoId: quartosPorChave.dunas.id,
        pousadaId: pousada.id,
        dataInicio: diasApartirDeHoje(9),
        dataFim: diasApartirDeHoje(10),
        origem: "BOOKING",
        observacao: "Reserva sincronizada via Booking.com — bloqueio automático de disponibilidade.",
        criadoPor: admin.id,
      },
    ],
  });

  console.log(`
✅ Seed concluído!

Login ADMIN:
Email: admin@pousadaventodomar.com.br
Senha: demo123

Login RECEPCIONISTA:
Email: recepcao@pousadaventodomar.com.br
Senha: demo123

Dados criados:
- 1 pousada
- 2 usuários
- ${quartosCriados.length} quartos
- ${hospedesCriados.length} hóspedes
- ${reservasData.length} reservas (passadas, atuais e futuras)
- 3 bloqueios externos (anti-overbooking)
`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
