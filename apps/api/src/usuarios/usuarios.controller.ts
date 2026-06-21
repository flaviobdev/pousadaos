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

@Controller("api/usuarios")
@Roles(UsuarioRole.ADMIN)
@UseFilters(HttpExceptionFilter)
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Get()
  findAll(@CurrentUser() usuarioLogado: JwtPayload, @Query() paginationDto: PaginationDto) {
    return this.usuariosService.findAll(usuarioLogado.pousadaId, paginationDto);
  }

  @Get(":id")
  findById(@CurrentUser() usuarioLogado: JwtPayload, @Param("id") id: string) {
    return this.usuariosService.findById(usuarioLogado.pousadaId, id);
  }

  @Post()
  create(@CurrentUser() usuarioLogado: JwtPayload, @Body() dto: CreateUsuarioDto) {
    return this.usuariosService.create(usuarioLogado.pousadaId, dto);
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
  desativar(@CurrentUser() usuarioLogado: JwtPayload, @Param("id") id: string) {
    return this.usuariosService.desativar(usuarioLogado.pousadaId, id, usuarioLogado.sub);
  }

  @Patch(":id/reativar")
  reativar(@CurrentUser() usuarioLogado: JwtPayload, @Param("id") id: string) {
    return this.usuariosService.reativar(usuarioLogado.pousadaId, id);
  }

  @Patch(":id/senha")
  resetSenha(
    @CurrentUser() usuarioLogado: JwtPayload,
    @Param("id") id: string,
    @Body() dto: ResetSenhaDto,
  ) {
    return this.usuariosService.resetSenha(usuarioLogado.pousadaId, id, dto);
  }
}
