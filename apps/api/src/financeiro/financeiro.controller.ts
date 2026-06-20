import { Body, Controller, Get, Param, Patch, Query, Res, StreamableFile, UseFilters } from "@nestjs/common";
import type { Response } from "express";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { UsuarioRole } from "../generated/prisma/client";
import { HttpExceptionFilter } from "../common/exceptions/filters/http-exception.filter";
import type { JwtPayload } from "../auth/jwt-payload.interface";
import { FinanceiroService } from "./financeiro.service";
import { RelatorioExportacaoService } from "./relatorio-exportacao.service";
import { EditarValorDto } from "./dto/editar-valor.dto";
import { AtualizarPagamentoDto } from "./dto/atualizar-pagamento.dto";
import { RelatorioQueryDto } from "./dto/relatorio-query.dto";
import { ExportarRelatorioDto } from "./dto/exportar-relatorio.dto";

@Controller("api/financeiro")
@Roles(UsuarioRole.ADMIN)
@UseFilters(HttpExceptionFilter)
export class FinanceiroController {
  constructor(
    private readonly financeiroService: FinanceiroService,
    private readonly relatorioExportacaoService: RelatorioExportacaoService,
  ) {}

  @Get("resumo")
  resumo(@CurrentUser() usuarioLogado: JwtPayload) {
    return this.financeiroService.resumo(usuarioLogado.pousadaId);
  }

  @Get("pagamentos-pendentes")
  pagamentosPendentes(@CurrentUser() usuarioLogado: JwtPayload) {
    return this.financeiroService.pagamentosPendentes(usuarioLogado.pousadaId);
  }

  @Get("relatorio")
  relatorio(@CurrentUser() usuarioLogado: JwtPayload, @Query() query: RelatorioQueryDto) {
    return this.financeiroService.relatorio(usuarioLogado.pousadaId, query);
  }

  @Get("relatorio/exportar")
  async exportarRelatorio(
    @CurrentUser() usuarioLogado: JwtPayload,
    @Query() query: ExportarRelatorioDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const arquivo = await this.relatorioExportacaoService.exportar(usuarioLogado.pousadaId, query);
    res.set({
      "Content-Type": arquivo.contentType,
      "Content-Disposition": `attachment; filename="${arquivo.filename}"`,
    });
    return new StreamableFile(arquivo.buffer);
  }

  @Patch("reservas/:id/valor")
  editarValor(@CurrentUser() usuarioLogado: JwtPayload, @Param("id") id: string, @Body() dto: EditarValorDto) {
    return this.financeiroService.editarValor(usuarioLogado.pousadaId, id, dto, usuarioLogado);
  }

  @Patch("reservas/:id/pagamento")
  atualizarPagamento(
    @CurrentUser() usuarioLogado: JwtPayload,
    @Param("id") id: string,
    @Body() dto: AtualizarPagamentoDto,
  ) {
    return this.financeiroService.atualizarPagamento(usuarioLogado.pousadaId, id, dto);
  }
}
