import { HttpStatus, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AppException } from "../common/exceptions/app.exception";
import { Prisma } from "../generated/prisma/client";
import type { CanalReserva, StatusPagamento } from "../generated/prisma/enums";
import { ExportarRelatorioDto } from "./dto/exportar-relatorio.dto";
import type { DadosRelatorioExportacao } from "./exportacao/tipos";
import { gerarCsv } from "./exportacao/gerar-csv";
import { gerarXlsx } from "./exportacao/gerar-xlsx";
import { gerarPdf } from "./exportacao/gerar-pdf";

export interface ArquivoExportado {
  buffer: Buffer;
  contentType: string;
  filename: string;
}

const MESES = [
  "janeiro",
  "fevereiro",
  "marco",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

function somarDecimal(valores: Prisma.Decimal[]): Prisma.Decimal {
  return valores.reduce((total, valor) => total.plus(valor), new Prisma.Decimal(0));
}

function formatarDataArquivo(data: Date): string {
  const dia = String(data.getDate()).padStart(2, "0");
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  return `${dia}-${mes}-${data.getFullYear()}`;
}

function nomeArquivoBase(pousadaSlug: string, inicio: Date, fimInclusivo: Date): string {
  const mesmoMes = inicio.getFullYear() === fimInclusivo.getFullYear() && inicio.getMonth() === fimInclusivo.getMonth();
  if (mesmoMes) {
    return `relatorio-financeiro-${pousadaSlug}-${MESES[inicio.getMonth()]}-${inicio.getFullYear()}`;
  }
  return `relatorio-financeiro-${pousadaSlug}-${formatarDataArquivo(inicio)}-a-${formatarDataArquivo(fimInclusivo)}`;
}

@Injectable()
export class RelatorioExportacaoService {
  constructor(private readonly prisma: PrismaService) {}

  async exportar(pousadaId: string, dto: ExportarRelatorioDto): Promise<ArquivoExportado> {
    const inicio = new Date(`${dto.inicio}T00:00:00`);
    const fimExclusivo = new Date(`${dto.fim}T00:00:00`);
    fimExclusivo.setDate(fimExclusivo.getDate() + 1);

    if (fimExclusivo <= inicio) {
      throw new AppException("O período informado é inválido", HttpStatus.BAD_REQUEST);
    }

    const pousada = await this.prisma.pousada.findUnique({ where: { id: pousadaId } });
    if (!pousada) {
      throw new AppException("Pousada não encontrada", HttpStatus.NOT_FOUND);
    }

    const reservas = await this.prisma.reserva.findMany({
      where: {
        pousadaId,
        status: { not: "CANCELADA" },
        dataEntrada: { gte: inicio, lt: fimExclusivo },
      },
      include: { hospede: true, quarto: true },
      orderBy: { dataEntrada: "asc" },
    });

    const linhas = reservas.map((reserva) => ({
      dataEntrada: reserva.dataEntrada,
      dataSaida: reserva.dataSaida,
      noites: Math.max(1, Math.round((reserva.dataSaida.getTime() - reserva.dataEntrada.getTime()) / 86_400_000)),
      hospedeNome: reserva.hospede.nome,
      quartoNome: reserva.quarto.nome,
      canal: reserva.canal,
      valorTotal: reserva.valorTotal.toNumber(),
      valorPago: reserva.valorPago?.toNumber() ?? null,
      statusPagamento: reserva.pagamento,
    }));

    const pagas = reservas.filter((r) => r.pagamento === "PAGO");
    const pendentesOuParciais = reservas.filter(
      (r) => r.pagamento === "PENDENTE" || r.pagamento === "PAGO_PARCIAL",
    );

    const receitaTotal = somarDecimal(pagas.map((r) => r.valorTotal)).toNumber();
    const receitaPendente = somarDecimal(pendentesOuParciais.map((r) => r.valorTotal)).toNumber();
    const totalReservas = reservas.length;
    const ticketMedio = totalReservas > 0 ? receitaTotal / totalReservas : 0;

    const porCanalMap = new Map<CanalReserva, Prisma.Decimal>();
    for (const r of pagas) {
      porCanalMap.set(r.canal, (porCanalMap.get(r.canal) ?? new Prisma.Decimal(0)).plus(r.valorTotal));
    }
    const totaisPorCanal = Array.from(porCanalMap.entries())
      .map(([canal, valor]) => ({ canal, valor: valor.toNumber() }))
      .sort((a, b) => b.valor - a.valor);

    const porStatusMap = new Map<StatusPagamento, Prisma.Decimal>();
    for (const r of reservas) {
      porStatusMap.set(r.pagamento, (porStatusMap.get(r.pagamento) ?? new Prisma.Decimal(0)).plus(r.valorTotal));
    }
    const totaisPorStatusPagamento = Array.from(porStatusMap.entries())
      .map(([status, valor]) => ({ status, valor: valor.toNumber() }))
      .sort((a, b) => b.valor - a.valor);

    const fimInclusivo = new Date(fimExclusivo);
    fimInclusivo.setDate(fimInclusivo.getDate() - 1);

    const dados: DadosRelatorioExportacao = {
      pousadaNome: pousada.nome,
      pousadaSlug: pousada.slug,
      pousadaCidade: pousada.cidade,
      pousadaEstado: pousada.estado,
      periodoInicio: inicio,
      periodoFim: fimInclusivo,
      geradoEm: new Date(),
      linhas,
      resumo: { receitaTotal, receitaPendente, totalReservas, ticketMedio },
      totaisPorCanal,
      totaisPorStatusPagamento,
    };

    const nomeBase = nomeArquivoBase(pousada.slug, inicio, fimInclusivo);

    if (dto.formato === "csv") {
      return { buffer: gerarCsv(dados), contentType: "text/csv; charset=utf-8", filename: `${nomeBase}.csv` };
    }
    if (dto.formato === "xlsx") {
      const buffer = await gerarXlsx(dados);
      return {
        buffer,
        contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        filename: `${nomeBase}.xlsx`,
      };
    }
    const buffer = await gerarPdf(dados);
    return { buffer, contentType: "application/pdf", filename: `${nomeBase}.pdf` };
  }
}
