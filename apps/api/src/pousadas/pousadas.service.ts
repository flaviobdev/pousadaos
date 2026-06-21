import { HttpStatus, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AppException } from "../common/exceptions/app.exception";
import type { Pousada, CicloCobranca } from "../generated/prisma/client";
import { UpdatePousadaDto } from "./dto/update-pousada.dto";
import { UpdateWhatsappDto } from "./dto/update-whatsapp.dto";
import { UpdatePlanoDto } from "./dto/update-plano.dto";

export const PRECO_MENSAL_PLANO = 97;
export const DESCONTO_ANUAL_PLANO = 0.2;

export interface PlanoInfo extends Pousada {
  valorVigente: number;
  proximaCobranca: string;
}

function calcularValorVigente(cicloCobranca: CicloCobranca): number {
  if (cicloCobranca === "ANUAL") {
    return PRECO_MENSAL_PLANO * 12 * (1 - DESCONTO_ANUAL_PLANO);
  }
  return PRECO_MENSAL_PLANO;
}

function calcularProximaCobranca(cicloCobranca: CicloCobranca): string {
  const hoje = new Date();
  if (cicloCobranca === "ANUAL") {
    return new Date(hoje.getFullYear() + 1, hoje.getMonth(), hoje.getDate()).toISOString();
  }
  return new Date(hoje.getFullYear(), hoje.getMonth() + 1, 1).toISOString();
}

@Injectable()
export class PousadasService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Pousada> {
    const pousada = await this.prisma.pousada.findUnique({ where: { id } });
    if (!pousada) {
      throw new AppException("Pousada não encontrada", HttpStatus.NOT_FOUND);
    }
    return pousada;
  }

  async updateDadosGerais(id: string, dto: UpdatePousadaDto): Promise<Pousada> {
    await this.findById(id);
    return this.prisma.pousada.update({ where: { id }, data: dto });
  }

  async updateWhatsapp(id: string, dto: UpdateWhatsappDto): Promise<Pousada> {
    await this.findById(id);
    return this.prisma.pousada.update({ where: { id }, data: dto });
  }

  async findPlano(id: string): Promise<PlanoInfo> {
    const pousada = await this.findById(id);
    return {
      ...pousada,
      valorVigente: calcularValorVigente(pousada.cicloCobranca),
      proximaCobranca: calcularProximaCobranca(pousada.cicloCobranca),
    };
  }

  async updatePlano(id: string, dto: UpdatePlanoDto): Promise<PlanoInfo> {
    await this.findById(id);
    const pousada = await this.prisma.pousada.update({ where: { id }, data: dto });
    return {
      ...pousada,
      valorVigente: calcularValorVigente(pousada.cicloCobranca),
      proximaCobranca: calcularProximaCobranca(pousada.cicloCobranca),
    };
  }
}
