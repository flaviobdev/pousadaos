import { Body, Controller, Delete, Get, Param, Post, Put, UseFilters } from "@nestjs/common";
import type { Quarto } from "@saas-turismo/types";
import { QuartosService } from "./quartos.service";
import { Roles } from "../common/decorators/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { UsuarioRole } from '../generated/prisma/client';
import { QuartosDto } from "./dto/quartos.dto";
import { HttpExceptionFilter } from "../common/exceptions/filters/http-exception.filter";
import type { JwtPayload } from "../auth/jwt-payload.interface";
import { AuditoriaService } from "../auditoria/auditoria.service";


@Controller("api/quartos")
@Roles(UsuarioRole.ADMIN, UsuarioRole.RECEPCIONISTA)
@UseFilters(HttpExceptionFilter)
export class QuartosController {
  constructor(
    private readonly quartosService: QuartosService,
    private readonly auditoriaService: AuditoriaService,
  ) {}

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
  async create(@CurrentUser() usuarioLogado: JwtPayload, @Body() quarto: QuartosDto): Promise<Quarto> {
    const resultado = await this.quartosService.create(quarto);
    await this.auditoriaService.registrar({
      pousadaId: usuarioLogado.pousadaId,
      usuarioId: usuarioLogado.sub,
      acao: "quarto.criar",
      entidade: "Quarto",
      entidadeId: resultado.id,
      descricao: `Criou o quarto ${resultado.nome}`,
    });
    return resultado;
  }

  @Put(":id")
  @Roles(UsuarioRole.ADMIN, UsuarioRole.RECEPCIONISTA)
  async update(
    @CurrentUser() usuarioLogado: JwtPayload,
    @Param("id") id: string,
    @Body() quarto: Partial<QuartosDto>,
  ): Promise<Quarto> {
    // Recepcionista só pode alterar o status do quarto (ex: marcar como limpo), não os demais dados
    const dadosAtualizacao =
      usuarioLogado.role === UsuarioRole.RECEPCIONISTA ? { status: quarto.status } : quarto;
    const resultado = await this.quartosService.update(id, dadosAtualizacao);
    await this.auditoriaService.registrar({
      pousadaId: usuarioLogado.pousadaId,
      usuarioId: usuarioLogado.sub,
      acao: "quarto.editar",
      entidade: "Quarto",
      entidadeId: resultado.id,
      descricao: `Editou o quarto ${resultado.nome}`,
    });
    return resultado;
  }

  @Delete(":id")
  @Roles(UsuarioRole.ADMIN)
  async delete(@CurrentUser() usuarioLogado: JwtPayload, @Param("id") id: string): Promise<void> {
    const quarto = await this.quartosService.findById(id);
    await this.quartosService.delete(id);
    await this.auditoriaService.registrar({
      pousadaId: usuarioLogado.pousadaId,
      usuarioId: usuarioLogado.sub,
      acao: "quarto.desativar",
      entidade: "Quarto",
      entidadeId: id,
      descricao: `Desativou o quarto ${quarto.nome}`,
    });
  }
}
