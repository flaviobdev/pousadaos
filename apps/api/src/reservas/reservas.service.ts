import { HttpStatus, Injectable } from "@nestjs/common";
import type { Reserva } from "@saas-turismo/types";
import type { CanalReserva, StatusPagamento, StatusReserva } from "src/generated/prisma/enums";
import { PrismaService } from "src/prisma/prisma.service";
import { CreateReservaDto } from "./dto/create-reserva.dto";
import { ReservasException } from "./exceptions/reservas.exception";
import type { Hospede, Reserva as ReservaModel } from "src/generated/prisma/client";

export type ReservaComHospede = Reserva & { hospede: string; telefone: string };

const STATUS_RESERVA: Record<StatusReserva, Reserva["status"]> = {
  CONFIRMADA: "confirmada",
  HOSPEDADO: "em-andamento",
  FINALIZADA: "finalizada",
  CANCELADA: "cancelada",
};

const STATUS_PAGAMENTO: Record<StatusPagamento, Reserva["statusPagamento"]> = {
  PAGO: "pago",
  PAGO_PARCIAL: "parcial",
  PENDENTE: "pendente",
  CANCELADO: "pendente",
};

const CANAL_RESERVA: Record<CanalReserva, Reserva["canal"]> = {
  DIRETO: "direto",
  BOOKING: "booking",
  AIRBNB: "airbnb",
  WHATSAPP: "whatsapp",
  TELEFONE: "whatsapp",
  OUTRO: "whatsapp",
};

const STATUS_RESERVA_PARA_PRISMA: Record<Reserva["status"], StatusReserva> = {
  confirmada: "CONFIRMADA",
  "em-andamento": "HOSPEDADO",
  finalizada: "FINALIZADA",
  cancelada: "CANCELADA",
};

const STATUS_PAGAMENTO_PARA_PRISMA: Record<Reserva["statusPagamento"], StatusPagamento> = {
  pago: "PAGO",
  parcial: "PAGO_PARCIAL",
  pendente: "PENDENTE",
};

const CANAL_RESERVA_PARA_PRISMA: Record<Reserva["canal"], CanalReserva> = {
  direto: "DIRETO",
  booking: "BOOKING",
  airbnb: "AIRBNB",
  whatsapp: "WHATSAPP",
};

function mapReserva(reserva: ReservaModel & { hospede: Hospede }): ReservaComHospede {
  return {
    id: reserva.id,
    quartoId: reserva.quartoId,
    hospedeId: reserva.hospedeId,
    hospede: reserva.hospede.nome,
    telefone: reserva.hospede.telefone,
    numHospedes: reserva.numeroHospedes,
    checkIn: reserva.dataEntrada.toISOString(),
    checkOut: reserva.dataSaida.toISOString(),
    valorTotal: reserva.valorTotal.toNumber(),
    statusPagamento: STATUS_PAGAMENTO[reserva.pagamento],
    status: STATUS_RESERVA[reserva.status],
    canal: CANAL_RESERVA[reserva.canal],
    observacoes: reserva.observacoes ?? undefined,
  };
}

@Injectable()
export class ReservasService {
  constructor(private readonly prismaService: PrismaService) { }

  async findAll(): Promise<ReservaComHospede[]> {
    const reservas = await this.prismaService.reserva.findMany({
      include: { hospede: true },
    });

    return reservas.map(mapReserva);
  }

  async findOne(id: string): Promise<ReservaComHospede> {
    const reserva = await this.prismaService.reserva.findUnique({
      where: {
        id,
      },
      include: { hospede: true },
    })

    if (!reserva) {
      throw new ReservasException("Reserva não encontrada", HttpStatus.NOT_FOUND);
    }

    return mapReserva(reserva);
  }

  async create(createReservaDto: CreateReservaDto): Promise<ReservaComHospede> {

    const quarto = await this.prismaService.quarto.findUnique({
      where: {
        id: createReservaDto.quartoId,
      },
    });


    const pousada = await this.prismaService.pousada.findUnique({
      where: {
        id: createReservaDto.pousadaId,
      },
    });

    const quartoOcupado = await this.prismaService.reserva.findFirst({
      where: {
        quartoId: createReservaDto.quartoId,
        OR: [
          {
            dataEntrada: {
              lte: new Date(createReservaDto.checkIn),
            },
            dataSaida: {
              gte: new Date(createReservaDto.checkIn),
            },
          },
          {
            dataEntrada: {
              lte: new Date(createReservaDto.checkOut),
            },
            dataSaida: {
              gte: new Date(createReservaDto.checkOut),
            },
          },
          {
            dataEntrada: {
              gte: new Date(createReservaDto.checkIn),
            },
            dataSaida: {
              lte: new Date(createReservaDto.checkOut),
            },
          },
        ],
      },
    });

    if (quartoOcupado) {
      throw new ReservasException("Quarto já está reservado para as datas selecionadas", HttpStatus.FORBIDDEN);
    }

    if (!pousada) {
      throw new ReservasException("Pousada não encontrada", HttpStatus.NOT_FOUND);
    }
    if (!quarto) {
      throw new ReservasException("Quarto não encontrado", HttpStatus.NOT_FOUND);
    }

    const hospede = await this.prismaService.hospede.create({
      data: {
        nome: createReservaDto.hospedeNome,
        telefone: createReservaDto.hospedeTelefone,
        email: "",
        pousadaId: createReservaDto.pousadaId,
      },
    });

    const novaReserva = await this.prismaService.reserva.create({
      data: {
        quartoId: createReservaDto.quartoId,
        hospedeId: hospede.id,
        pousadaId: createReservaDto.pousadaId,
        numeroHospedes: createReservaDto.numHospedes,
        dataEntrada: new Date(createReservaDto.checkIn),
        dataSaida: new Date(createReservaDto.checkOut),
        valorTotal: createReservaDto.valorTotal,
        pagamento: STATUS_PAGAMENTO_PARA_PRISMA[createReservaDto.statusPagamento],
        status: STATUS_RESERVA_PARA_PRISMA[createReservaDto.status],
        canal: CANAL_RESERVA_PARA_PRISMA[createReservaDto.canal],
        observacoes: createReservaDto.observacoes,
      },
    });

    return mapReserva({ ...novaReserva, hospede });
  }
}

