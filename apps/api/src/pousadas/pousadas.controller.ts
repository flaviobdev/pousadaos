import { Body, Controller, Get, Patch, Put, UseFilters } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { UsuarioRole } from "../generated/prisma/client";
import { HttpExceptionFilter } from "../common/exceptions/filters/http-exception.filter";
import type { JwtPayload } from "../auth/jwt-payload.interface";
import { PousadasService } from "./pousadas.service";
import { UpdatePousadaDto } from "./dto/update-pousada.dto";
import { UpdateWhatsappDto } from "./dto/update-whatsapp.dto";
import { UpdatePlanoDto } from "./dto/update-plano.dto";

@Controller("api/pousadas")
@Roles(UsuarioRole.ADMIN, UsuarioRole.RECEPCIONISTA)
@UseFilters(HttpExceptionFilter)
export class PousadasController {
  constructor(private readonly pousadasService: PousadasService) {}

  @Get("me")
  findMe(@CurrentUser() usuarioLogado: JwtPayload) {
    return this.pousadasService.findById(usuarioLogado.pousadaId);
  }

  @Put("me")
  @Roles(UsuarioRole.ADMIN)
  updateDadosGerais(@CurrentUser() usuarioLogado: JwtPayload, @Body() dto: UpdatePousadaDto) {
    return this.pousadasService.updateDadosGerais(usuarioLogado.pousadaId, dto);
  }

  @Put("me/whatsapp")
  @Roles(UsuarioRole.ADMIN)
  updateWhatsapp(@CurrentUser() usuarioLogado: JwtPayload, @Body() dto: UpdateWhatsappDto) {
    return this.pousadasService.updateWhatsapp(usuarioLogado.pousadaId, dto);
  }

  @Get("me/plano")
  findPlano(@CurrentUser() usuarioLogado: JwtPayload) {
    return this.pousadasService.findPlano(usuarioLogado.pousadaId);
  }

  @Patch("me/plano")
  @Roles(UsuarioRole.ADMIN)
  updatePlano(@CurrentUser() usuarioLogado: JwtPayload, @Body() dto: UpdatePlanoDto) {
    return this.pousadasService.updatePlano(usuarioLogado.pousadaId, dto);
  }
}
