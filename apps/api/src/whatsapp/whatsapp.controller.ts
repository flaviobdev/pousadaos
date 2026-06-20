import { Body, Controller, Get, Post, UseFilters } from "@nestjs/common";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { UsuarioRole } from "../generated/prisma/client";
import { HttpExceptionFilter } from "../common/exceptions/filters/http-exception.filter";
import type { JwtPayload } from "../auth/jwt-payload.interface";
import { WhatsappService } from "./whatsapp.service";
import { TestMensagemDto } from "./dto/test-mensagem.dto";

@Controller("api/whatsapp")
@Roles(UsuarioRole.ADMIN)
@UseFilters(HttpExceptionFilter)
export class WhatsappController {
  constructor(private readonly whatsappService: WhatsappService) {}

  @Get("status")
  async status(@CurrentUser() usuarioLogado: JwtPayload) {
    return { status: await this.whatsappService.status(usuarioLogado.pousadaId) };
  }

  @Post("connect")
  connect(@CurrentUser() usuarioLogado: JwtPayload) {
    return this.whatsappService.conectar(usuarioLogado.pousadaId);
  }

  @Post("disconnect")
  disconnect(@CurrentUser() usuarioLogado: JwtPayload) {
    return this.whatsappService.desconectar(usuarioLogado.pousadaId);
  }

  @Post("test")
  test(@CurrentUser() usuarioLogado: JwtPayload, @Body() dto: TestMensagemDto) {
    return this.whatsappService.enviarTexto(usuarioLogado.pousadaId, dto.numero, dto.mensagem);
  }
}
