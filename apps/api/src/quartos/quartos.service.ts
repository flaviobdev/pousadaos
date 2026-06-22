import { HttpStatus, Injectable } from "@nestjs/common";
import type { Quarto } from "@saas-turismo/types";
import { TipoQuarto, StatusQuarto } from "src/generated/prisma/enums";
import type { Quarto as QuartoModel } from "src/generated/prisma/client";
import { PrismaService } from "src/prisma/prisma.service";
import { Prisma } from '../generated/prisma/client';
import { QuartosDto } from "./dto/quartos.dto";
import { AppException } from "src/common/exceptions/app.exception";

const CATEGORIA_QUARTO: Record<TipoQuarto, Quarto["categoria"]> = {
  STANDARD: "Standard",
  LUXO: "Luxo",
  SUITE_MASTER: "Suíte Master",
};

const STATUS_QUARTO: Record<StatusQuarto, Quarto["status"]> = {
  LIVRE: "livre",
  OCUPADO: "ocupado",
  LIMPEZA: "limpeza",
  MANUTENCAO: "manutencao",
};

function mapQuarto(quarto: QuartoModel): Quarto {
  return {
    id: quarto.id,
    nome: quarto.nome,
    categoria: CATEGORIA_QUARTO[quarto.tipo],
    capacidade: quarto.capacidade,
    diaria: quarto.precoBaixaTemporada.toNumber(),
    precoAltaTemporada: quarto.precoAltaTemporada?.toNumber(),
    status: STATUS_QUARTO[quarto.status],
    comodidades: Array.isArray(quarto.amenidades) ? (quarto.amenidades as string[]) : [],
  };
}

const LIMITE_QUARTOS_PLANO = 12;

@Injectable()
export class QuartosService {
  constructor(private readonly prismaService: PrismaService) { }

  async findAll(pousadaId: string): Promise<Quarto[]> {
    const quartos = await this.prismaService.quarto.findMany({ where: { pousadaId, ativo: true } });

    return quartos.map(mapQuarto);
  }

  async findById(id: string): Promise<Quarto> {
    const quarto = await this.prismaService.quarto.findUnique({ where: { id } });

    if (!quarto || !quarto.ativo) {
      throw new AppException("Quarto não encontrado ou inativo", HttpStatus.NOT_FOUND);
    }

    return mapQuarto(quarto);
  }

  async create(quarto: QuartosDto): Promise<Quarto> {

    if (!quarto.pousadaId) {
      throw new AppException("A pousada é obrigatória para criar um quarto", HttpStatus.BAD_REQUEST);
    }

    if (quarto.status === StatusQuarto.OCUPADO) {
      throw new AppException("Não é possível criar um quarto já ocupado", HttpStatus.BAD_REQUEST);
    }

    const quartosAtivos = await this.prismaService.quarto.count({
      where: { pousadaId: quarto.pousadaId, ativo: true },
    });

    if (quartosAtivos >= LIMITE_QUARTOS_PLANO) {
      throw new AppException(
        `Seu plano permite até ${LIMITE_QUARTOS_PLANO} quartos. Fale com o suporte se precisar de mais.`,
        HttpStatus.BAD_REQUEST,
      );
    }

    const novoQuarto = await this.prismaService.quarto.create({
      data: {
        nome: quarto.nome,
        tipo: quarto.categoria,
        capacidade: quarto.capacidade,
        precoBaixaTemporada: quarto.diaria,
        precoAltaTemporada: quarto.precoAltaTemporada ?? undefined,
        status: quarto.status,
        amenidades: quarto.comodidades,
        pousadaId: quarto.pousadaId,
      },
    });

    return mapQuarto(novoQuarto);
  }

  async update(id: string, quarto: Partial<QuartosDto>): Promise<Quarto> {
    const quartoExistente = await this.prismaService.quarto.findUnique({ where: { id } });

    if (!quartoExistente || !quartoExistente.ativo) {
      throw new AppException("Quarto não encontrado ou inativo", HttpStatus.NOT_FOUND);
    }

    const quartoAtualizado = await this.prismaService.quarto.update({
      where: { id },
      data: {
        nome: quarto.nome ?? quartoExistente.nome,
        tipo: quarto.categoria ?? quartoExistente.tipo,
        capacidade: quarto.capacidade ?? quartoExistente.capacidade,
        precoBaixaTemporada: quarto.diaria ? new Prisma.Decimal(quarto.diaria) : quartoExistente.precoBaixaTemporada,
        // precoAltaTemporada: ausente no body = não muda; null explícito = limpa (volta a usar a
        // baixa pra qualquer data); número = define.
        precoAltaTemporada:
          quarto.precoAltaTemporada === undefined
            ? quartoExistente.precoAltaTemporada
            : quarto.precoAltaTemporada === null
              ? null
              : new Prisma.Decimal(quarto.precoAltaTemporada),
        status: quarto.status ?? quartoExistente.status,
        amenidades: quarto.comodidades ?? (quartoExistente.amenidades as string[]),
      },
    });

    return mapQuarto(quartoAtualizado);
  }

  async delete(id: string): Promise<void> {
    const quartoExistente = await this.prismaService.quarto.findUnique({ where: { id } });

    if (!quartoExistente || !quartoExistente.ativo) {
      throw new AppException("Quarto não encontrado ou inativo", HttpStatus.NOT_FOUND);
    }

    if (quartoExistente.status === StatusQuarto.OCUPADO) {
      throw new AppException("Não é possível excluir um quarto ocupado", HttpStatus.BAD_REQUEST);
    }

    await this.prismaService.quarto.update({
      where: { id },
      data: { ativo: false },
    });
  }

}
