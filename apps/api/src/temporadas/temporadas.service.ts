import { HttpStatus, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AppException } from "../common/exceptions/app.exception";
import { TipoTemporada } from "../generated/prisma/enums";
import type { Temporada } from "../generated/prisma/client";
import { CreateTemporadaDto } from "./dto/create-temporada.dto";
import { UpdateTemporadaDto } from "./dto/update-temporada.dto";

export interface TemporadaDetectada {
  id: string;
  nome: string;
  tipo: TipoTemporada;
}

export interface PrecoCalculado {
  precoTotal: number;
  precoPorNoite: number;
  noites: number;
  temporadaDetectada?: TemporadaDetectada;
}

function validarPeriodo(dataInicio: string, dataFim: string): void {
  if (new Date(dataFim) <= new Date(dataInicio)) {
    throw new AppException("A data de fim deve ser maior que a data de início", HttpStatus.BAD_REQUEST);
  }
}

@Injectable()
export class TemporadasService {
  constructor(private readonly prismaService: PrismaService) {}

  async findAll(pousadaId: string): Promise<Temporada[]> {
    return this.prismaService.temporada.findMany({
      where: { pousadaId },
      orderBy: { dataInicio: "desc" },
    });
  }

  async create(pousadaId: string, dto: CreateTemporadaDto): Promise<Temporada> {
    validarPeriodo(dto.dataInicio, dto.dataFim);

    return this.prismaService.temporada.create({
      data: {
        pousadaId,
        nome: dto.nome,
        tipo: dto.tipo,
        dataInicio: new Date(dto.dataInicio),
        dataFim: new Date(dto.dataFim),
      },
    });
  }

  async update(pousadaId: string, id: string, dto: UpdateTemporadaDto): Promise<Temporada> {
    const existente = await this.buscarOuFalhar(pousadaId, id);

    const dataInicio = dto.dataInicio ?? existente.dataInicio.toISOString();
    const dataFim = dto.dataFim ?? existente.dataFim.toISOString();
    validarPeriodo(dataInicio, dataFim);

    return this.prismaService.temporada.update({
      where: { id },
      data: {
        nome: dto.nome ?? existente.nome,
        tipo: dto.tipo ?? existente.tipo,
        dataInicio: new Date(dataInicio),
        dataFim: new Date(dataFim),
        ativa: dto.ativa ?? existente.ativa,
      },
    });
  }

  async delete(pousadaId: string, id: string): Promise<void> {
    await this.buscarOuFalhar(pousadaId, id);
    await this.prismaService.temporada.delete({ where: { id } });
  }

  // Sem quartoId no model Temporada de propósito: um período de alta/baixa vale pra pousada
  // inteira — quem diferencia o preço por quarto é Quarto.precoAltaTemporada/precoBaixaTemporada.
  async getPrecoParaDatas(quartoId: string, dataInicioStr: string, dataFimStr: string): Promise<PrecoCalculado> {
    const quarto = await this.prismaService.quarto.findUnique({ where: { id: quartoId } });
    if (!quarto) {
      throw new AppException("Quarto não encontrado", HttpStatus.NOT_FOUND);
    }

    const dataInicio = new Date(dataInicioStr);
    const dataFim = new Date(dataFimStr);
    const noites = Math.max(0, Math.round((dataFim.getTime() - dataInicio.getTime()) / (1000 * 60 * 60 * 24)));

    const temporadas = await this.prismaService.temporada.findMany({
      where: {
        pousadaId: quarto.pousadaId,
        ativa: true,
        dataInicio: { lt: dataFim },
        dataFim: { gt: dataInicio },
      },
    });

    const precoBaixa = quarto.precoBaixaTemporada.toNumber();
    const precoAlta = quarto.precoAltaTemporada?.toNumber() ?? precoBaixa;

    let noitesAlta = 0;
    for (let i = 0; i < noites; i++) {
      const noite = new Date(dataInicio);
      noite.setDate(noite.getDate() + i);
      const emAlta = temporadas.some(
        (t) => t.tipo === TipoTemporada.ALTA && noite >= t.dataInicio && noite < t.dataFim,
      );
      if (emAlta) noitesAlta++;
    }

    const noitesBaixa = noites - noitesAlta;
    const precoTotal = noitesAlta * precoAlta + noitesBaixa * precoBaixa;
    const precoPorNoite = noites > 0 ? precoTotal / noites : 0;

    let temporadaDetectada: TemporadaDetectada | undefined;
    if (noites > 0 && noitesAlta === noites) {
      const alta = temporadas.find(
        (t) => t.tipo === TipoTemporada.ALTA && dataInicio >= t.dataInicio && dataFim <= t.dataFim,
      );
      if (alta) temporadaDetectada = { id: alta.id, nome: alta.nome, tipo: alta.tipo };
    } else if (noites > 0 && noitesAlta === 0) {
      const baixa = temporadas.find(
        (t) => t.tipo === TipoTemporada.BAIXA && dataInicio >= t.dataInicio && dataFim <= t.dataFim,
      );
      if (baixa) temporadaDetectada = { id: baixa.id, nome: baixa.nome, tipo: baixa.tipo };
    }

    return { precoTotal, precoPorNoite, noites, temporadaDetectada };
  }

  private async buscarOuFalhar(pousadaId: string, id: string): Promise<Temporada> {
    const temporada = await this.prismaService.temporada.findFirst({ where: { id, pousadaId } });
    if (!temporada) {
      throw new AppException("Temporada não encontrada", HttpStatus.NOT_FOUND);
    }
    return temporada;
  }
}
