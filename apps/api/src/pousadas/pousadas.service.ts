import { HttpStatus, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AppException } from "../common/exceptions/app.exception";
import type { Pousada } from "../generated/prisma/client";
import { UpdatePousadaDto } from "./dto/update-pousada.dto";
import { UpdateWhatsappDto } from "./dto/update-whatsapp.dto";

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
}
