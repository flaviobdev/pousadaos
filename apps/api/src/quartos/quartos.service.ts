import { Injectable } from "@nestjs/common";
import type { Quarto } from "@saas-turismo/types";
import type { TipoQuarto, StatusQuarto } from "src/generated/prisma/enums";
import { PrismaService } from "src/prisma/prisma.service";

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

@Injectable()
export class QuartosService {
  constructor(private readonly prismaService: PrismaService) {}

  async findAll(): Promise<Quarto[]> {
    const quartos = await this.prismaService.quarto.findMany({ where: { ativo: true } });

    return quartos.map((quarto) => ({
      id: quarto.id,
      nome: quarto.nome,
      categoria: CATEGORIA_QUARTO[quarto.tipo],
      capacidade: quarto.capacidade,
      diaria: quarto.precoPorNoite.toNumber(),
      status: STATUS_QUARTO[quarto.status],
      comodidades: Array.isArray(quarto.amenidades) ? (quarto.amenidades as string[]) : [],
    }));
  }
}
