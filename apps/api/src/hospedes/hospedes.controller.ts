import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseFilters,
} from "@nestjs/common";
import { PaginationDto } from "src/common/dto/pagination.dto";
import { HospedesService } from "./hospedes.service";
import { CreateHospedeDto } from "./dto/create-hospede.dto";
import { UpdateHospedeDto } from "./dto/update-hospede.dto";
import { Roles } from "src/common/decorators/roles.decorator";
import { CurrentUser } from "src/common/decorators/current-user.decorator";
import { HttpExceptionFilter } from "src/common/exceptions/filters/http-exception.filter";
import { UsuarioRole } from "src/generated/prisma/enums";
import type { JwtPayload } from "src/auth/jwt-payload.interface";

@Controller("api/hospedes")
@Roles(UsuarioRole.ADMIN, UsuarioRole.RECEPCIONISTA)
@UseFilters(HttpExceptionFilter)
export class HospedesController {
  constructor(private readonly hospedesService: HospedesService) {}

  @Get()
  findAll(@CurrentUser() usuarioLogado: JwtPayload, @Query() paginationDto: PaginationDto) {
    return this.hospedesService.findAll(usuarioLogado.pousadaId, paginationDto);
  }

  @Get(":id")
  findOne(@CurrentUser() usuarioLogado: JwtPayload, @Param("id") id: string) {
    return this.hospedesService.findOne(usuarioLogado.pousadaId, id);
  }

  @Post()
  create(@CurrentUser() usuarioLogado: JwtPayload, @Body() dto: CreateHospedeDto) {
    return this.hospedesService.create(usuarioLogado.pousadaId, dto);
  }

  @Put(":id")
  update(
    @CurrentUser() usuarioLogado: JwtPayload,
    @Param("id") id: string,
    @Body() dto: UpdateHospedeDto,
  ) {
    return this.hospedesService.update(usuarioLogado.pousadaId, id, dto);
  }

  @Delete(":id")
  delete(@CurrentUser() usuarioLogado: JwtPayload, @Param("id") id: string) {
    return this.hospedesService.delete(usuarioLogado.pousadaId, id);
  }
}
