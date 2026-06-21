import { Injectable } from "@nestjs/common";
import type { Prisma, LogAuditoria } from "../generated/prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import type { PaginatedResult } from "../common/interfaces/paginated-result.interface";
import { AuditoriaQueryDto } from "./dto/auditoria-query.dto";

export interface RegistrarAuditoriaInput {
  pousadaId: string;
  usuarioId: string;
  acao: string;
  entidade: string;
  entidadeId: string;
  descricao: string;
  dadosAntes?: Prisma.InputJsonValue;
  dadosDepois?: Prisma.InputJsonValue;
}

@Injectable()
export class AuditoriaService {
  constructor(private readonly prisma: PrismaService) {}

  // Melhor esforço: a auditoria nunca deve quebrar a ação principal do usuário, então qualquer
  // falha aqui (busca do nome, escrita no banco) só vai pro console, nunca propaga.
  async registrar(input: RegistrarAuditoriaInput): Promise<void> {
    try {
      const usuario = await this.prisma.usuario.findUnique({ where: { id: input.usuarioId } });
      await this.prisma.logAuditoria.create({
        data: {
          pousadaId: input.pousadaId,
          usuarioId: input.usuarioId,
          usuarioNome: usuario?.nome ?? "Usuário removido",
          // Usuários nunca são excluídos de fato (só desativados), então esse fallback não deve
          // ocorrer na prática — existe só pra satisfazer o tipo não-nulo da coluna.
          usuarioRole: usuario?.role ?? "RECEPCIONISTA",
          acao: input.acao,
          entidade: input.entidade,
          entidadeId: input.entidadeId,
          descricao: input.descricao,
          dadosAntes: input.dadosAntes,
          dadosDepois: input.dadosDepois,
        },
      });
    } catch (error) {
      console.error("Falha ao registrar log de auditoria:", error);
    }
  }

  async findAll(pousadaId: string, query: AuditoriaQueryDto): Promise<PaginatedResult<LogAuditoria>> {
    const { limit = 10, offset = 0, usuarioId, acao, categoria, dataInicio, dataFim } = query;

    // dataFim chega como "YYYY-MM-DD" (dia inclusivo) — soma 1 dia e usa `lt` pra cobrir o dia
    // inteiro, no mesmo padrão usado em FinanceiroService#relatorio.
    const fimExclusivo = dataFim ? new Date(`${dataFim}T00:00:00`) : undefined;
    fimExclusivo?.setDate(fimExclusivo.getDate() + 1);

    const where: Prisma.LogAuditoriaWhereInput = {
      pousadaId,
      ...(usuarioId ? { usuarioId } : {}),
      ...(acao ? { acao } : {}),
      ...(categoria ? { acao: { startsWith: `${categoria}.` } } : {}),
      ...(dataInicio || fimExclusivo
        ? {
            createdAt: {
              ...(dataInicio ? { gte: new Date(`${dataInicio}T00:00:00`) } : {}),
              ...(fimExclusivo ? { lt: fimExclusivo } : {}),
            },
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      this.prisma.logAuditoria.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.logAuditoria.count({ where }),
    ]);

    return { data, total, limit, offset };
  }
}
