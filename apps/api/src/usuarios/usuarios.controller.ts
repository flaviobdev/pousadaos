import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseFilters,

} from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { UsuarioRole } from "../generated/prisma/client";
import { HttpExceptionFilter } from "../common/exceptions/filters/http-exception.filter";
import { PaginationDto } from "../common/dto/pagination.dto";
import type { JwtPayload } from "../auth/jwt-payload.interface";
import { UsuariosService } from "./usuarios.service";
import { CreateUsuarioDto } from "./dto/create-usuario.dto";
import { UpdateUsuarioDto } from "./dto/update-usuario.dto";
import { ResetSenhaDto } from "./dto/reset-senha.dto";
import { AuditoriaService } from "../auditoria/auditoria.service";

@Controller("api/usuarios")
@Roles(UsuarioRole.ADMIN)
@UseFilters(HttpExceptionFilter)
export class UsuariosController {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly auditoriaService: AuditoriaService,
  ) {}

  @Get()
  findAll(@CurrentUser() usuarioLogado: JwtPayload, @Query() paginationDto: PaginationDto) {
    return this.usuariosService.findAll(usuarioLogado.pousadaId, paginationDto);
  }

  @Get(":id")
  findById(@CurrentUser() usuarioLogado: JwtPayload, @Param("id") id: string) {
    return this.usuariosService.findById(usuarioLogado.pousadaId, id);
  }

  @Post()
  async create(@CurrentUser() usuarioLogado: JwtPayload, @Body() dto: CreateUsuarioDto) {
    const resultado = await this.usuariosService.create(usuarioLogado.pousadaId, dto);
    await this.auditoriaService.registrar({
      pousadaId: usuarioLogado.pousadaId,
      usuarioId: usuarioLogado.sub,
      acao: "usuario.criar",
      entidade: "Usuario",
      entidadeId: resultado.id,
      descricao: `Criou o usuário ${resultado.nome} (${resultado.role === "ADMIN" ? "Admin" : "Recepcionista"})`,
    });
    return resultado;
  }

  @Put(":id")
  update(
    @CurrentUser() usuarioLogado: JwtPayload,
    @Param("id") id: string,
    @Body() dto: UpdateUsuarioDto,
  ) {
    return this.usuariosService.update(usuarioLogado.pousadaId, id, dto);
  }

  @Patch(":id/desativar")
  async desativar(@CurrentUser() usuarioLogado: JwtPayload, @Param("id") id: string) {
    const resultado = await this.usuariosService.desativar(usuarioLogado.pousadaId, id, usuarioLogado.sub);
    await this.auditoriaService.registrar({
      pousadaId: usuarioLogado.pousadaId,
      usuarioId: usuarioLogado.sub,
      acao: "usuario.desativar",
      entidade: "Usuario",
      entidadeId: resultado.id,
      descricao: `Desativou o usuário ${resultado.nome}`,
    });
    return resultado;
  }

  @Patch(":id/reativar")
  reativar(@CurrentUser() usuarioLogado: JwtPayload, @Param("id") id: string) {
    return this.usuariosService.reativar(usuarioLogado.pousadaId, id);
  }

  @Patch(":id/senha")
  async resetSenha(
    @CurrentUser() usuarioLogado: JwtPayload,
    @Param("id") id: string,
    @Body() dto: ResetSenhaDto,
  ) {
    const resultado = await this.usuariosService.resetSenha(usuarioLogado.pousadaId, id, dto);
    await this.auditoriaService.registrar({
      pousadaId: usuarioLogado.pousadaId,
      usuarioId: usuarioLogado.sub,
      acao: "usuario.resetar_senha",
      entidade: "Usuario",
      entidadeId: resultado.id,
      descricao: `Redefiniu a senha do usuário ${resultado.nome}`,
    });
    return resultado;
  }
}
