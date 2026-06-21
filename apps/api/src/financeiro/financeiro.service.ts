import { HttpStatus, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AppException } from "../common/exceptions/app.exception";
import { Prisma } from "../generated/prisma/client";
import type { Reserva } from "../generated/prisma/client";
import { EditarValorDto } from "./dto/editar-valor.dto";
import { AtualizarPagamentoDto } from "./dto/atualizar-pagamento.dto";
import { RelatorioQueryDto } from "./dto/relatorio-query.dto";

interface HistoricoValorEntry {
  valorAnterior: number;
  valorNovo: number;
  motivo: string | null;
  alteradoPor: string;
  alteradoEm: string;
}

function somarDecimal(valores: Prisma.Decimal[]): Prisma.Decimal {
  return valores.reduce((total, valor) => total.plus(valor), new Prisma.Decimal(0));
}

function inicioDoMes(referencia: Date): Date {
  return new Date(referencia.getFullYear(), referencia.getMonth(), 1);
}

@Injectable()
export class FinanceiroService {
  constructor(private readonly prisma: PrismaService) {}

  async resumo(pousadaId: string) {
    const agora = new Date();
    const inicioMesAtual = inicioDoMes(agora);
    const inicioMesSeguinte = inicioDoMes(new Date(agora.getFullYear(), agora.getMonth() + 1, 1));
    const inicioMesAnterior = inicioDoMes(new Date(agora.getFullYear(), agora.getMonth() - 1, 1));

    const [reservasMesAtual, reservasPagasMesAnterior, reservasPendentesMes] = await Promise.all([
      this.prisma.reserva.findMany({
        where: { pousadaId, dataEntrada: { gte: inicioMesAtual, lt: inicioMesSeguinte } },
      }),
      this.prisma.reserva.findMany({
        where: {
          pousadaId,
          pagamento: "PAGO",
          dataEntrada: { gte: inicioMesAnterior, lt: inicioMesAtual },
        },
      }),
      this.prisma.reserva.findMany({
        where: {
          pousadaId,
          pagamento: { in: ["PENDENTE", "PAGO_PARCIAL"] },
          dataEntrada: { gte: inicioMesAtual, lt: inicioMesSeguinte },
        },
      }),
    ]);

    const reservasPagasMesAtual = reservasMesAtual.filter((reserva) => reserva.pagamento === "PAGO");
    const receitaTotal = somarDecimal(reservasPagasMesAtual.map((reserva) => reserva.valorTotal));
    const receitaPendente = somarDecimal(reservasPendentesMes.map((reserva) => reserva.valorTotal));
    const receitaMesAnterior = somarDecimal(reservasPagasMesAnterior.map((reserva) => reserva.valorTotal));

    const totalReservasMes = reservasMesAtual.length;
    const ticketMedio =
      totalReservasMes > 0 ? receitaTotal.dividedBy(totalReservasMes) : new Prisma.Decimal(0);

    const comparativoMesAnterior = receitaMesAnterior.isZero()
      ? 0
      : receitaTotal.minus(receitaMesAnterior).dividedBy(receitaMesAnterior).times(100).toNumber();

    return {
      receitaTotal: receitaTotal.toNumber(),
      receitaPendente: receitaPendente.toNumber(),
      totalReservasMes,
      ticketMedio: ticketMedio.toNumber(),
      comparativoMesAnterior: Math.round(comparativoMesAnterior * 10) / 10,
    };
  }

  async pagamentosPendentes(pousadaId: string) {
    const reservas = await this.prisma.reserva.findMany({
      where: { pousadaId, pagamento: { in: ["PENDENTE", "PAGO_PARCIAL"] } },
      include: { hospede: true, quarto: true },
      orderBy: { dataEntrada: "asc" },
    });

    return reservas.map((reserva) => ({
      id: reserva.id,
      hospedeNome: reserva.hospede.nome,
      quartoNome: reserva.quarto.nome,
      valorTotal: reserva.valorTotal.toNumber(),
      valorPago: reserva.valorPago?.toNumber() ?? null,
      dataEntrada: reserva.dataEntrada.toISOString(),
      dataSaida: reserva.dataSaida.toISOString(),
      pagamento: reserva.pagamento,
    }));
  }

  async relatorio(pousadaId: string, query: RelatorioQueryDto) {
    const inicio = new Date(`${query.inicio}T00:00:00`);
    const fimExclusivo = new Date(`${query.fim}T00:00:00`);
    fimExclusivo.setDate(fimExclusivo.getDate() + 1);

    if (fimExclusivo <= inicio) {
      throw new AppException("O período informado é inválido", HttpStatus.BAD_REQUEST);
    }

    const reservas = await this.prisma.reserva.findMany({
      where: {
        pousadaId,
        pagamento: "PAGO",
        dataEntrada: { gte: inicio, lt: fimExclusivo },
      },
      include: { quarto: true },
    });

    const porDiaMap = new Map<string, Prisma.Decimal>();
    const porQuartoMap = new Map<string, { nome: string; valor: Prisma.Decimal }>();
    const porCanalMap = new Map<string, Prisma.Decimal>();

    for (const reserva of reservas) {
      const dia = reserva.dataEntrada.toISOString().slice(0, 10);
      porDiaMap.set(dia, (porDiaMap.get(dia) ?? new Prisma.Decimal(0)).plus(reserva.valorTotal));

      const quartoAtual = porQuartoMap.get(reserva.quartoId);
      porQuartoMap.set(reserva.quartoId, {
        nome: reserva.quarto.nome,
        valor: (quartoAtual?.valor ?? new Prisma.Decimal(0)).plus(reserva.valorTotal),
      });

      porCanalMap.set(
        reserva.canal,
        (porCanalMap.get(reserva.canal) ?? new Prisma.Decimal(0)).plus(reserva.valorTotal),
      );
    }

    const receitaPorDia = Array.from(porDiaMap.entries())
      .map(([data, valor]) => ({ data, valor: valor.toNumber() }))
      .sort((a, b) => a.data.localeCompare(b.data));

    const receitaPorQuarto = Array.from(porQuartoMap.entries())
      .map(([quartoId, { nome, valor }]) => ({ quartoId, quartoNome: nome, valor: valor.toNumber() }))
      .sort((a, b) => b.valor - a.valor);

    const receitaPorCanal = Array.from(porCanalMap.entries())
      .map(([canal, valor]) => ({ canal, valor: valor.toNumber() }))
      .sort((a, b) => b.valor - a.valor);

    return { receitaPorDia, receitaPorQuarto, receitaPorCanal };
  }

  async editarValor(
    pousadaId: string,
    id: string,
    dto: EditarValorDto,
    usuario: { email: string },
  ) {
    const reserva = await this.buscarReservaDaPousada(pousadaId, id);

    if (dto.valorTotal < 0) {
      throw new AppException("O valor não pode ser negativo", HttpStatus.BAD_REQUEST);
    }

    const historico = Array.isArray(reserva.historicoValor)
      ? (reserva.historicoValor as unknown as HistoricoValorEntry[])
      : [];

    const novaEntrada: HistoricoValorEntry = {
      valorAnterior: reserva.valorTotal.toNumber(),
      valorNovo: dto.valorTotal,
      motivo: dto.motivo ?? null,
      alteradoPor: usuario.email,
      alteradoEm: new Date().toISOString(),
    };

    const atualizada = await this.prisma.reserva.update({
      where: { id },
      data: {
        valorTotal: dto.valorTotal,
        historicoValor: [...historico, novaEntrada] as unknown as Prisma.InputJsonValue,
      },
      include: { hospede: true },
    });

    return {
      ...atualizada,
      valorTotal: atualizada.valorTotal.toNumber(),
      valorPago: atualizada.valorPago?.toNumber() ?? null,
      valorAnterior: novaEntrada.valorAnterior,
      hospedeNome: atualizada.hospede.nome,
    };
  }

  async atualizarPagamento(pousadaId: string, id: string, dto: AtualizarPagamentoDto) {
    const reserva = await this.buscarReservaDaPousada(pousadaId, id);
    const valorTotalAtual = reserva.valorTotal.toNumber();

    if (dto.valorPago !== undefined) {
      if (dto.valorPago < 0) {
        throw new AppException("O valor pago não pode ser negativo", HttpStatus.BAD_REQUEST);
      }
      if (dto.valorPago > valorTotalAtual) {
        throw new AppException(
          "O valor pago não pode ser maior que o valor total",
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    const valorPago =
      dto.valorPago ?? (dto.pagamento === "PAGO" ? valorTotalAtual : reserva.valorPago?.toNumber() ?? null);

    const atualizada = await this.prisma.reserva.update({
      where: { id },
      data: {
        pagamento: dto.pagamento,
        valorPago,
      },
      include: { hospede: true },
    });

    return {
      ...atualizada,
      valorTotal: atualizada.valorTotal.toNumber(),
      valorPago: atualizada.valorPago?.toNumber() ?? null,
      hospedeNome: atualizada.hospede.nome,
    };
  }

  private async buscarReservaDaPousada(pousadaId: string, id: string): Promise<Reserva> {
    const reserva = await this.prisma.reserva.findUnique({ where: { id } });
    if (!reserva || reserva.pousadaId !== pousadaId) {
      throw new AppException("Reserva não encontrada", HttpStatus.NOT_FOUND);
    }
    return reserva;
  }
}
