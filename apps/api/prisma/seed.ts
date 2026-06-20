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

async function main() {
  const pousada = await prisma.pousada.upsert({
    where: { slug: "pousada-vento-do-mar" },
    update: {},
    create: {
      nome: "Pousada Vento do Mar",
      slug: "pousada-vento-do-mar",
      email: "contato@pousadaventodomar.com.br",
      telefone: "(82) 99999-1234",
      cidade: "Maceió",
      estado: "AL",
      cep: "57035-000",
      endereco: "Av. Doutor Antônio Gouveia, 1200 - Pajuçara",
    },
  });

  const senhaHash = await bcrypt.hash("pousada123", 10);

  await prisma.usuario.upsert({
    where: { pousadaId_email: { pousadaId: pousada.id, email: "dona@pousadaventodomar.com.br" } },
    update: {},
    create: {
      nome: "Maria Souza",
      email: "dona@pousadaventodomar.com.br",
      senhaHash,
      role: "ADMIN",
      ativo: true,
      pousadaId: pousada.id,
    },
  });

  // Usuários adicionais de exemplo, usados para testar a área de gestão de usuários.
  const usuariosDeExemplo: { nome: string; email: string; role: "ADMIN" | "RECEPCIONISTA" }[] = [
    { nome: "Carlos Editado", email: "carlos.teste@pousadaventodomar.com.br", role: "RECEPCIONISTA" },
    { nome: "Segundo Admin", email: "segundo.admin@pousadaventodomar.com.br", role: "ADMIN" },
    { nome: "Funcionario Editado", email: "funcionario.teste@pousadaventodomar.com.br", role: "RECEPCIONISTA" },
    { nome: "Recepcao Teste", email: "recepcao.teste@pousadaventodomar.com.br", role: "RECEPCIONISTA" },
  ];

  for (const usuario of usuariosDeExemplo) {
    await prisma.usuario.upsert({
      where: { pousadaId_email: { pousadaId: pousada.id, email: usuario.email } },
      update: {},
      create: {
        nome: usuario.nome,
        email: usuario.email,
        senhaHash,
        role: usuario.role,
        ativo: true,
        pousadaId: pousada.id,
      },
    });
  }

  // Recriação idempotente dos dados de exemplo desta pousada.
  await prisma.reserva.deleteMany({ where: { pousadaId: pousada.id } });
  await prisma.quarto.deleteMany({ where: { pousadaId: pousada.id } });
  await prisma.hospede.deleteMany({ where: { pousadaId: pousada.id } });

  const [mareMansa, coqueiral, brisaDoMar, suiteMaster, recantoVerde] = await Promise.all([
    prisma.quarto.create({
      data: {
        nome: "Quarto Maré Mansa",
        descricao: "Quarto aconchegante com vista parcial para o mar.",
        tipo: "STANDARD",
        capacidade: 2,
        precoPorNoite: "220.00",
        status: "LIVRE",
        amenidades: ["Wi-Fi", "Ar-condicionado", "Frigobar"],
        pousadaId: pousada.id,
      },
    }),
    prisma.quarto.create({
      data: {
        nome: "Quarto Coqueiral",
        descricao: "Quarto espaçoso com varanda voltada para o coqueiral.",
        tipo: "STANDARD",
        capacidade: 3,
        precoPorNoite: "260.00",
        status: "OCUPADO",
        amenidades: ["Wi-Fi", "Ar-condicionado", "Varanda"],
        pousadaId: pousada.id,
      },
    }),
    prisma.quarto.create({
      data: {
        nome: "Suíte Brisa do Mar",
        descricao: "Suíte com banheira e vista privilegiada para o mar.",
        tipo: "LUXO",
        capacidade: 2,
        precoPorNoite: "420.00",
        status: "LIVRE",
        amenidades: ["Wi-Fi", "Ar-condicionado", "Banheira", "Vista para o mar"],
        pousadaId: pousada.id,
      },
    }),
    prisma.quarto.create({
      data: {
        nome: "Suíte Master Pajuçara",
        descricao: "Nossa maior suíte, ideal para famílias.",
        tipo: "SUITE_MASTER",
        capacidade: 4,
        precoPorNoite: "680.00",
        status: "LIMPEZA",
        amenidades: ["Wi-Fi", "Ar-condicionado", "Banheira de hidromassagem", "Varanda privativa", "Cama king"],
        pousadaId: pousada.id,
      },
    }),
    prisma.quarto.create({
      data: {
        nome: "Quarto Recanto Verde",
        descricao: "Quarto tranquilo de frente para o jardim.",
        tipo: "LUXO",
        capacidade: 2,
        precoPorNoite: "380.00",
        status: "MANUTENCAO",
        amenidades: ["Wi-Fi", "Ar-condicionado", "Cofre"],
        pousadaId: pousada.id,
      },
    }),
  ]);

  const [anaPaula, carlosEduardo, fernanda] = await Promise.all([
    prisma.hospede.create({
      data: {
        nome: "Ana Paula Lima",
        email: "ana.lima@example.com",
        telefone: "(82) 98888-1111",
        cpf: "123.456.789-00",
        pousadaId: pousada.id,
      },
    }),
    prisma.hospede.create({
      data: {
        nome: "Carlos Eduardo Santos",
        email: "carlos.santos@example.com",
        telefone: "(11) 97777-2222",
        cpf: "987.654.321-00",
        pousadaId: pousada.id,
      },
    }),
    prisma.hospede.create({
      data: {
        nome: "Fernanda Oliveira",
        email: "fernanda.oliveira@example.com",
        telefone: "(21) 96666-3333",
        observacoes: "Prefere quartos longe do elevador.",
        pousadaId: pousada.id,
      },
    }),
  ]);

  await prisma.reserva.createMany({
    data: [
      {
        quartoId: coqueiral.id,
        hospedeId: anaPaula.id,
        pousadaId: pousada.id,
        dataEntrada: diasApartirDeHoje(-2),
        dataSaida: diasApartirDeHoje(3),
        numeroHospedes: 2,
        status: "HOSPEDADO",
        canal: "DIRETO",
        pagamento: "PAGO",
        valorTotal: "1300.00",
      },
      {
        quartoId: mareMansa.id,
        hospedeId: carlosEduardo.id,
        pousadaId: pousada.id,
        dataEntrada: diasApartirDeHoje(10),
        dataSaida: diasApartirDeHoje(15),
        numeroHospedes: 2,
        status: "CONFIRMADA",
        canal: "BOOKING",
        pagamento: "PAGO_PARCIAL",
        valorTotal: "1100.00",
      },
      {
        quartoId: brisaDoMar.id,
        hospedeId: fernanda.id,
        pousadaId: pousada.id,
        dataEntrada: diasApartirDeHoje(-20),
        dataSaida: diasApartirDeHoje(-15),
        numeroHospedes: 1,
        status: "FINALIZADA",
        canal: "AIRBNB",
        pagamento: "PAGO",
        valorTotal: "2100.00",
      },
      {
        quartoId: suiteMaster.id,
        hospedeId: anaPaula.id,
        pousadaId: pousada.id,
        dataEntrada: diasApartirDeHoje(30),
        dataSaida: diasApartirDeHoje(33),
        numeroHospedes: 4,
        status: "CANCELADA",
        canal: "WHATSAPP",
        pagamento: "CANCELADO",
        valorTotal: "2040.00",
        observacoes: "Hóspede cancelou por motivos pessoais.",
      },
    ],
  });

  console.log(`Seed concluído para a pousada "${pousada.nome}" (${pousada.id}).`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
