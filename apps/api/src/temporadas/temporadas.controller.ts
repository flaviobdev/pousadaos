import { Body, Controller, Delete, Get, Param, Patch, Post, UseFilters } from "@nestjs/common";
import { TemporadasService } from "./temporadas.service";
import { CreateTemporadaDto } from "./dto/create-temporada.dto";
import { UpdateTemporadaDto } from "./dto/update-temporada.dto";
import { Roles } from "../common/decorators/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { UsuarioRole } from "../generated/prisma/client";
import { HttpExceptionFilter } from "../common/exceptions/filters/http-exception.filter";
import { AuditoriaService } from "../auditoria/auditoria.service";
import type { JwtPayload } from "../auth/jwt-payload.interface";

@Controller("api/temporadas")
@Roles(UsuarioRole.ADMIN)
@UseFilters(HttpExceptionFilter)
export class TemporadasController {
  constructor(
    private readonly temporadasService: TemporadasService,
    private readonly auditoriaService: AuditoriaService,
  ) {}

  @Get()
  findAll(@CurrentUser() usuarioLogado: JwtPayload) {
    return this.temporadasService.findAll(usuarioLogado.pousadaId);
  }

  @Post()
  async create(@CurrentUser() usuarioLogado: JwtPayload, @Body() dto: CreateTemporadaDto) {
    const resultado = await this.temporadasService.create(usuarioLogado.pousadaId, dto);
    await this.auditoriaService.registrar({
      pousadaId: usuarioLogado.pousadaId,
      usuarioId: usuarioLogado.sub,
      acao: "temporada.criar",
      entidade: "Temporada",
      entidadeId: resultado.id,
      descricao: `Criou a temporada ${resultado.nome} (${resultado.tipo === "ALTA" ? "Alta" : "Baixa"})`,
    });
    return resultado;
  }

  @Patch(":id")
  async update(
    @CurrentUser() usuarioLogado: JwtPayload,
    @Param("id") id: string,
    @Body() dto: UpdateTemporadaDto,
  ) {
    const resultado = await this.temporadasService.update(usuarioLogado.pousadaId, id, dto);
    await this.auditoriaService.registrar({
      pousadaId: usuarioLogado.pousadaId,
      usuarioId: usuarioLogado.sub,
      acao: "temporada.editar",
      entidade: "Temporada",
      entidadeId: resultado.id,
      descricao: `Editou a temporada ${resultado.nome}`,
    });
    return resultado;
  }

  @Delete(":id")
  async delete(@CurrentUser() usuarioLogado: JwtPayload, @Param("id") id: string) {
    await this.temporadasService.delete(usuarioLogado.pousadaId, id);
    await this.auditoriaService.registrar({
      pousadaId: usuarioLogado.pousadaId,
      usuarioId: usuarioLogado.sub,
      acao: "temporada.remover",
      entidade: "Temporada",
      entidadeId: id,
      descricao: "Removeu uma temporada",
    });
  }
}
