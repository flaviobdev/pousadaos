import { Body, Controller, Delete, Get, Param, Post, Query, UseFilters } from "@nestjs/common";
import { BloqueiosExternosService } from "./bloqueios-externos.service";
import { CreateBloqueioExternoDto } from "./dto/create-bloqueio-externo.dto";
import { QueryBloqueioExternoDto } from "./dto/query-bloqueio-externo.dto";
import { Roles } from "../common/decorators/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { UsuarioRole } from "../generated/prisma/client";
import { HttpExceptionFilter } from "../common/exceptions/filters/http-exception.filter";
import type { JwtPayload } from "../auth/jwt-payload.interface";

@Controller("api/bloqueios-externos")
@UseFilters(HttpExceptionFilter)
@Roles(UsuarioRole.ADMIN, UsuarioRole.RECEPCIONISTA)
export class BloqueiosExternosController {
  constructor(private readonly bloqueiosExternosService: BloqueiosExternosService) {}

  @Get()
  async findAll(@CurrentUser() usuarioLogado: JwtPayload, @Query() query: QueryBloqueioExternoDto) {
    return this.bloqueiosExternosService.findAll(usuarioLogado.pousadaId, query);
  }

  @Post()
  async create(@CurrentUser() usuarioLogado: JwtPayload, @Body() createBloqueioDto: CreateBloqueioExternoDto) {
    return this.bloqueiosExternosService.create(createBloqueioDto, usuarioLogado.pousadaId, usuarioLogado.sub);
  }

  @Delete(":id")
  async remove(@CurrentUser() usuarioLogado: JwtPayload, @Param("id") id: string): Promise<void> {
    return this.bloqueiosExternosService.remove(id, usuarioLogado.pousadaId);
  }
}
