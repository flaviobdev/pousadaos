import { HttpStatus, Injectable } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";
import { AppException } from "src/common/exceptions/app.exception";
import { CreateBloqueioExternoDto } from "./dto/create-bloqueio-externo.dto";
import { QueryBloqueioExternoDto } from "./dto/query-bloqueio-externo.dto";
import type { BloqueioExterno, Quarto } from "src/generated/prisma/client";

export type BloqueioExternoComQuarto = BloqueioExterno & { quartoNome: string; criadoPorNome: string };

export interface AvisoReservaExistente {
  tipo: "reserva_existente";
  mensagem: string;
  reservaId: string;
}

export type BloqueioExternoCriado = BloqueioExternoComQuarto & { aviso?: AvisoReservaExistente };

function mapBloqueio(
  bloqueio: BloqueioExterno & { quarto: Quarto },
  criadoPorNome: string,
): BloqueioExternoComQuarto {
  const { quarto, ...resto } = bloqueio;
  return { ...resto, quartoNome: quarto.nome, criadoPorNome };
}

@Injectable()
export class BloqueiosExternosService {
  constructor(private readonly prismaService: PrismaService) {}

  async findAll(pousadaId: string, query: QueryBloqueioExternoDto): Promise<BloqueioExternoComQuarto[]> {
    const bloqueios = await this.prismaService.bloqueioExterno.findMany({
      where: {
        pousadaId,
        ...(query.quartoId ? { quartoId: query.quartoId } : {}),
        ...(query.dataInicio && query.dataFim
          ? {
              dataInicio: { lt: new Date(query.dataFim) },
              dataFim: { gt: new Date(query.dataInicio) },
            }
          : {}),
      },
      include: { quarto: true },
      orderBy: { dataInicio: "asc" },
    });

    const usuarios = await this.prismaService.usuario.findMany({
      where: { id: { in: [...new Set(bloqueios.map((b) => b.criadoPor))] } },
    });
    const nomesPorId = new Map(usuarios.map((u) => [u.id, u.nome]));

    return bloqueios.map((b) => mapBloqueio(b, nomesPorId.get(b.criadoPor) ?? "Usuário removido"));
  }

  async findConflito(quartoId: string, dataInicio: Date, dataFim: Date): Promise<BloqueioExternoComQuarto | null> {
    const bloqueio = await this.prismaService.bloqueioExterno.findFirst({
      where: {
        quartoId,
        dataInicio: { lt: dataFim },
        dataFim: { gt: dataInicio },
      },
      include: { quarto: true },
      orderBy: { dataInicio: "asc" },
    });

    return bloqueio ? mapBloqueio(bloqueio, "") : null;
  }

  async create(
    dto: CreateBloqueioExternoDto,
    pousadaId: string,
    usuarioId: string,
  ): Promise<BloqueioExternoCriado> {
    const dataInicio = new Date(dto.dataInicio);
    const dataFim = new Date(dto.dataFim);

    if (dataFim <= dataInicio) {
      throw new AppException("A data final deve ser maior que a data inicial", HttpStatus.BAD_REQUEST);
    }

    const quarto = await this.prismaService.quarto.findUnique({ where: { id: dto.quartoId } });

    if (!quarto || quarto.pousadaId !== pousadaId) {
      throw new AppException("Quarto não encontrado", HttpStatus.NOT_FOUND);
    }

    const usuario = await this.prismaService.usuario.findUnique({ where: { id: usuarioId } });

    const bloqueio = await this.prismaService.bloqueioExterno.create({
      data: {
        quartoId: dto.quartoId,
        pousadaId,
        dataInicio,
        dataFim,
        origem: dto.origem,
        observacao: dto.observacao,
        criadoPor: usuarioId,
      },
    });

    const bloqueioCriado = mapBloqueio({ ...bloqueio, quarto }, usuario?.nome ?? "Usuário removido");

    const reservaConflitante = await this.prismaService.reserva.findFirst({
      where: {
        quartoId: dto.quartoId,
        status: { in: ["CONFIRMADA", "HOSPEDADO"] },
        dataEntrada: { lt: dataFim },
        dataSaida: { gt: dataInicio },
      },
      include: { hospede: true },
    });

    if (!reservaConflitante) {
      return bloqueioCriado;
    }

    return {
      ...bloqueioCriado,
      aviso: {
        tipo: "reserva_existente",
        mensagem: `Esse quarto já tem uma reserva confirmada para essas datas (hóspede: ${reservaConflitante.hospede.nome}). Confirme se o bloqueio ainda é necessário.`,
        reservaId: reservaConflitante.id,
      },
    };
  }

  async findById(id: string, pousadaId: string): Promise<BloqueioExternoComQuarto | null> {
    const bloqueio = await this.prismaService.bloqueioExterno.findUnique({
      where: { id },
      include: { quarto: true },
    });

    if (!bloqueio || bloqueio.pousadaId !== pousadaId) {
      return null;
    }

    return mapBloqueio(bloqueio, "");
  }

  async remove(id: string, pousadaId: string): Promise<void> {
    const bloqueio = await this.prismaService.bloqueioExterno.findUnique({ where: { id } });

    if (!bloqueio || bloqueio.pousadaId !== pousadaId) {
      throw new AppException("Bloqueio não encontrado", HttpStatus.NOT_FOUND);
    }

    await this.prismaService.bloqueioExterno.delete({ where: { id } });
  }
}
