import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseFilters } from "@nestjs/common";
import { PousadasAdminService } from "./pousadas-admin.service";
import { AuditoriaService } from "../auditoria/auditoria.service";
import { Roles } from "../common/decorators/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { UsuarioRole } from "../generated/prisma/client";
import { HttpExceptionFilter } from "../common/exceptions/filters/http-exception.filter";
import type { JwtPayload } from "../auth/jwt-payload.interface";
import { CreatePousadaAdminDto } from "./dto/create-pousada-admin.dto";
import { UpdatePousadaAdminDto } from "./dto/update-pousada-admin.dto";
import { UpdatePousadaStatusDto } from "./dto/update-pousada-status.dto";
import { PousadasAdminQueryDto } from "./dto/pousadas-admin-query.dto";

// Rotas exclusivas de SUPER_ADMIN — nunca filtram por pousadaId do JWT, já que aqui a lógica é
// inversa: o operador da plataforma enxerga e administra todas as pousadas clientes.
@Controller("api/painel-interno/pousadas")
@Roles(UsuarioRole.SUPER_ADMIN)
@UseFilters(HttpExceptionFilter)
export class PousadasAdminController {
  constructor(
    private readonly pousadasAdminService: PousadasAdminService,
    private readonly auditoriaService: AuditoriaService,
  ) {}

  @Get()
  findAll(@Query() query: PousadasAdminQueryDto) {
    return this.pousadasAdminService.findAll(query);
  }

  @Get(":id")
  findById(@Param("id") id: string) {
    return this.pousadasAdminService.findById(id);
  }

  @Post()
  async create(@CurrentUser() usuarioLogado: JwtPayload, @Body() dto: CreatePousadaAdminDto) {
    const resultado = await this.pousadasAdminService.create(dto);
    await this.auditoriaService.registrar({
      pousadaId: resultado.pousada.id,
      usuarioId: usuarioLogado.sub,
      acao: "pousada.criar",
      entidade: "Pousada",
      entidadeId: resultado.pousada.id,
      descricao: `Criou a pousada ${resultado.pousada.nome} e o usuário admin ${resultado.admin.nome}`,
    });
    return resultado;
  }

  @Patch(":id")
  async update(
    @CurrentUser() usuarioLogado: JwtPayload,
    @Param("id") id: string,
    @Body() dto: UpdatePousadaAdminDto,
  ) {
    const resultado = await this.pousadasAdminService.update(id, dto);
    await this.auditoriaService.registrar({
      pousadaId: resultado.id,
      usuarioId: usuarioLogado.sub,
      acao: "pousada.editar",
      entidade: "Pousada",
      entidadeId: resultado.id,
      descricao: `Editou os dados cadastrais da pousada ${resultado.nome}`,
    });
    return resultado;
  }

  @Patch(":id/status")
  async updateStatus(
    @CurrentUser() usuarioLogado: JwtPayload,
    @Param("id") id: string,
    @Body() dto: UpdatePousadaStatusDto,
  ) {
    const resultado = await this.pousadasAdminService.updateStatus(id, dto);
    await this.auditoriaService.registrar({
      pousadaId: resultado.id,
      usuarioId: usuarioLogado.sub,
      acao: "pousada.status",
      entidade: "Pousada",
      entidadeId: resultado.id,
      descricao: `Alterou o status da pousada ${resultado.nome} para ${resultado.status}`,
    });
    return resultado;
  }

  @Delete(":id")
  async delete(@Param("id") id: string) {
    // Exclusão definitiva também remove o histórico de auditoria dessa pousada (ver
    // PousadasAdminService#delete) — não há onde registrar esse log depois do fato, então essa
    // ação fica fora do AuditoriaService de propósito.
    await this.pousadasAdminService.delete(id);
  }
}
