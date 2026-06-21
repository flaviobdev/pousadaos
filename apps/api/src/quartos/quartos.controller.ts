import { Body, Controller, Delete, Get, Param, Post, Put, UseFilters } from "@nestjs/common";
import type { Quarto } from "@saas-turismo/types";
import { QuartosService } from "./quartos.service";
import { Roles } from "../common/decorators/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { UsuarioRole } from '../generated/prisma/client';
import { QuartosDto } from "./dto/quartos.dto";
import { HttpExceptionFilter } from "../common/exceptions/filters/http-exception.filter";
import type { JwtPayload } from "../auth/jwt-payload.interface";


@Controller("api/quartos")
@Roles(UsuarioRole.ADMIN, UsuarioRole.RECEPCIONISTA)
@UseFilters(HttpExceptionFilter)
export class QuartosController {
  constructor(private readonly quartosService: QuartosService) {}

  @Get()
  async findAll(@CurrentUser() usuarioLogado: JwtPayload): Promise<Quarto[]> {
    return this.quartosService.findAll(usuarioLogado.pousadaId);
  }

  @Get(":id")
  async findById(@Param("id") id: string): Promise<Quarto> {
    return this.quartosService.findById(id);
  }

  @Post()
  @Roles(UsuarioRole.ADMIN)
  async create(@Body() quarto: QuartosDto): Promise<Quarto> {
    return this.quartosService.create(quarto);
  }

  @Put(":id")
  @Roles(UsuarioRole.ADMIN)
  async update(@Param("id") id: string, @Body() quarto: Partial<QuartosDto>): Promise<Quarto> {
    return this.quartosService.update(id, quarto);
  }

  @Delete(":id")
  @Roles(UsuarioRole.ADMIN)
  async delete(@Param("id") id: string): Promise<void> {
    return this.quartosService.delete(id);
  }
}
