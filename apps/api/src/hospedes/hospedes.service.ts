import { HttpStatus, Injectable } from "@nestjs/common";
import { PaginationDto } from "src/common/dto/pagination.dto";
import { PrismaService } from "src/prisma/prisma.service";
import { AppException } from "src/common/exceptions/app.exception";
import type { PaginatedResult } from "src/common/interfaces/paginated-result.interface";
import { CreateHospedeDto } from "./dto/create-hospede.dto";
import { UpdateHospedeDto } from "./dto/update-hospede.dto";
import type { Hospede } from "src/generated/prisma/client";

function normalizarCpf(cpf?: string): string | undefined {
    const valor = cpf?.trim();
    return valor ? valor : undefined;
}

@Injectable()
export class HospedesService {
    constructor(private readonly prismaService: PrismaService) { }

    async findAll(pousadaId: string, paginationDto: PaginationDto): Promise<PaginatedResult<Hospede>> {
        const { limit = 10, offset = 0 } = paginationDto;

        const where = { pousadaId };

        const [data, total] = await Promise.all([
            this.prismaService.hospede.findMany({
                where,
                take: limit,
                skip: offset,
                orderBy: {
                    nome: "asc",
                },
            }),
            this.prismaService.hospede.count({
                where,
            }),
        ]);

        return {
            data,
            total,
            limit,
            offset,
        };
    }

    async findOne(pousadaId: string, id: string): Promise<Hospede> {
        return this.buscarOuFalhar(pousadaId, id);
    }

    async create(pousadaId: string, dto: CreateHospedeDto): Promise<Hospede> {
        const cpf = normalizarCpf(dto.cpf);

        if (dto.email) {
            const emailEmUso = await this.prismaService.hospede.findFirst({
                where: { pousadaId, email: dto.email },
            });
            if (emailEmUso) {
                throw new AppException("Já existe um hóspede com esse email nesta pousada", HttpStatus.CONFLICT);
            }
        }

        if (cpf) {
            const cpfEmUso = await this.prismaService.hospede.findFirst({ where: { pousadaId, cpf } });
            if (cpfEmUso) {
                throw new AppException("Já existe um hóspede com esse CPF nesta pousada", HttpStatus.CONFLICT);
            }
        }

        return this.prismaService.hospede.create({
            data: {
                nome: dto.nome,
                email: dto.email ?? "",
                telefone: dto.telefone,
                cpf,
                observacoes: dto.observacoes,
                pousadaId,
            },
        });
    }

    async update(pousadaId: string, id: string, dto: UpdateHospedeDto): Promise<Hospede> {
        const existente = await this.buscarOuFalhar(pousadaId, id);
        const cpf = dto.cpf !== undefined ? normalizarCpf(dto.cpf) : existente.cpf ?? undefined;

        if (dto.email && dto.email !== existente.email) {
            const emailEmUso = await this.prismaService.hospede.findFirst({
                where: { pousadaId, email: dto.email, id: { not: id } },
            });
            if (emailEmUso) {
                throw new AppException("Já existe um hóspede com esse email nesta pousada", HttpStatus.CONFLICT);
            }
        }

        if (cpf && cpf !== existente.cpf) {
            const cpfEmUso = await this.prismaService.hospede.findFirst({
                where: { pousadaId, cpf, id: { not: id } },
            });
            if (cpfEmUso) {
                throw new AppException("Já existe um hóspede com esse CPF nesta pousada", HttpStatus.CONFLICT);
            }
        }

        return this.prismaService.hospede.update({
            where: { id },
            data: {
                nome: dto.nome ?? existente.nome,
                email: dto.email ?? existente.email,
                telefone: dto.telefone ?? existente.telefone,
                cpf: dto.cpf !== undefined ? cpf ?? null : existente.cpf,
                observacoes: dto.observacoes ?? existente.observacoes,
            },
        });
    }

    async delete(pousadaId: string, id: string): Promise<void> {
        await this.buscarOuFalhar(pousadaId, id);

        const reservasVinculadas = await this.prismaService.reserva.count({ where: { hospedeId: id } });
        if (reservasVinculadas > 0) {
            throw new AppException(
                "Não é possível excluir um hóspede com reservas associadas.",
                HttpStatus.CONFLICT,
            );
        }

        await this.prismaService.hospede.delete({ where: { id } });
    }

    private async buscarOuFalhar(pousadaId: string, id: string): Promise<Hospede> {
        const hospede = await this.prismaService.hospede.findFirst({ where: { id, pousadaId } });
        if (!hospede) {
            throw new AppException("Hóspede não encontrado", HttpStatus.NOT_FOUND);
        }
        return hospede;
    }
}
