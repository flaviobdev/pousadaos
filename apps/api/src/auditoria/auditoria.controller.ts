import { Controller, Get, Query, UseFilters, UsePipes, ValidationPipe } from "@nestjs/common";
import { AuditoriaService } from "./auditoria.service";
import { AuditoriaQueryDto } from "./dto/auditoria-query.dto";
import { Roles } from "../common/decorators/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { UsuarioRole } from "../generated/prisma/client";
import { HttpExceptionFilter } from "../common/exceptions/filters/http-exception.filter";
import type { JwtPayload } from "../auth/jwt-payload.interface";

@Controller("api/auditoria")
@Roles(UsuarioRole.ADMIN)
@UseFilters(HttpExceptionFilter)
@UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
export class AuditoriaController {
  constructor(private readonly auditoriaService: AuditoriaService) {}

  @Get()
  findAll(@CurrentUser() usuarioLogado: JwtPayload, @Query() query: AuditoriaQueryDto) {
    return this.auditoriaService.findAll(usuarioLogado.pousadaId, query);
  }
}
