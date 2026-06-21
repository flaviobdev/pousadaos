import { Controller, Get, UseFilters } from "@nestjs/common";
import { PainelService, type PainelHoje } from "./painel.service";
import { Roles } from "../common/decorators/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { UsuarioRole } from "../generated/prisma/client";
import { HttpExceptionFilter } from "../common/exceptions/filters/http-exception.filter";
import type { JwtPayload } from "../auth/jwt-payload.interface";

@Controller("api/painel")
@Roles(UsuarioRole.ADMIN, UsuarioRole.RECEPCIONISTA)
@UseFilters(HttpExceptionFilter)
export class PainelController {
  constructor(private readonly painelService: PainelService) {}

  @Get("hoje")
  async hoje(@CurrentUser() usuarioLogado: JwtPayload): Promise<PainelHoje> {
    return this.painelService.hoje(usuarioLogado.pousadaId);
  }
}
