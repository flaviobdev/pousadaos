import { Body, Controller, Delete, Get, Param, Post, Query, UseFilters } from "@nestjs/common";
import { BloqueiosExternosService } from "./bloqueios-externos.service";
import { CreateBloqueioExternoDto } from "./dto/create-bloqueio-externo.dto";
import { QueryBloqueioExternoDto } from "./dto/query-bloqueio-externo.dto";
import { Roles } from "../common/decorators/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { UsuarioRole } from "../generated/prisma/client";
import { HttpExceptionFilter } from "../common/exceptions/filters/http-exception.filter";
import type { JwtPayload } from "../auth/jwt-payload.interface";
import { AuditoriaService } from "../auditoria/auditoria.service";
import { formatarDataBR } from "../common/utils/formatar-data-br.util";

@Controller("api/bloqueios-externos")
@UseFilters(HttpExceptionFilter)
@Roles(UsuarioRole.ADMIN, UsuarioRole.RECEPCIONISTA)
export class BloqueiosExternosController {
  constructor(
    private readonly bloqueiosExternosService: BloqueiosExternosService,
    private readonly auditoriaService: AuditoriaService,
  ) {}

  @Get()
  async findAll(@CurrentUser() usuarioLogado: JwtPayload, @Query() query: QueryBloqueioExternoDto) {
    return this.bloqueiosExternosService.findAll(usuarioLogado.pousadaId, query);
  }

  @Post()
  async create(@CurrentUser() usuarioLogado: JwtPayload, @Body() createBloqueioDto: CreateBloqueioExternoDto) {
    const resultado = await this.bloqueiosExternosService.create(
      createBloqueioDto,
      usuarioLogado.pousadaId,
      usuarioLogado.sub,
    );
    await this.auditoriaService.registrar({
      pousadaId: usuarioLogado.pousadaId,
      usuarioId: usuarioLogado.sub,
      acao: "bloqueio_externo.criar",
      entidade: "BloqueioExterno",
      entidadeId: resultado.id,
      descricao: `Criou um bloqueio externo no quarto ${resultado.quartoNome} de ${formatarDataBR(resultado.dataInicio)} a ${formatarDataBR(resultado.dataFim)}`,
    });
    return resultado;
  }

  @Delete(":id")
  async remove(@CurrentUser() usuarioLogado: JwtPayload, @Param("id") id: string): Promise<void> {
    const bloqueio = await this.bloqueiosExternosService.findById(id, usuarioLogado.pousadaId);
    await this.bloqueiosExternosService.remove(id, usuarioLogado.pousadaId);
    await this.auditoriaService.registrar({
      pousadaId: usuarioLogado.pousadaId,
      usuarioId: usuarioLogado.sub,
      acao: "bloqueio_externo.remover",
      entidade: "BloqueioExterno",
      entidadeId: id,
      descricao: bloqueio
        ? `Removeu o bloqueio externo do quarto ${bloqueio.quartoNome} (${formatarDataBR(bloqueio.dataInicio)} a ${formatarDataBR(bloqueio.dataFim)})`
        : "Removeu um bloqueio externo",
    });
  }
}
