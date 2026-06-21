import {
  Body,
  Controller,
  Delete,
  FileTypeValidator,
  Get,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseFilters,
  UseInterceptors,
  UsePipes,
  ValidationPipe,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import {
  ReservasService,
  type ConfirmacaoPagamento,
  type ReservaComHospede,
  type SinalPendente,
} from "./reservas.service";
import { CreateReservaDto } from "./dto/create-reserva.dto";
import { DefinirSinalDto } from "./dto/definir-sinal.dto";
import { ConfirmarPagamentoDto } from "./dto/confirmar-pagamento.dto";
import { Roles } from "../common/decorators/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { UsuarioRole } from "../generated/prisma/client";
import { HttpExceptionFilter } from "../common/exceptions/filters/http-exception.filter";
import { PaginationDto } from "../common/dto/pagination.dto";
import type { PaginatedResult } from "../common/interfaces/paginated-result.interface";
import type { JwtPayload } from "../auth/jwt-payload.interface";

const TAMANHO_MAXIMO_COMPROVANTE = 5 * 1024 * 1024;
const TIPOS_COMPROVANTE_ACEITOS = /^(image\/jpe?g|image\/png|image\/webp|application\/pdf)$/;
// Teto um pouco acima do limite real (que o ParseFilePipe abaixo aplica com mensagem amigável) —
// só pra cortar uploads claramente abusivos antes de gastar memória bufferizando o arquivo todo.
const TETO_MULTER_COMPROVANTE = TAMANHO_MAXIMO_COMPROVANTE * 1.2;

function pipeArquivoComprovante() {
  return new ParseFilePipe({
    validators: [
      new MaxFileSizeValidator({
        maxSize: TAMANHO_MAXIMO_COMPROVANTE,
        errorMessage: "Arquivo muito grande (máximo 5MB)",
      }),
      new FileTypeValidator({
        fileType: TIPOS_COMPROVANTE_ACEITOS,
        errorMessage: "Formato não aceito. Envie uma imagem ou PDF.",
      }),
    ],
  });
}

@Controller("api/reservas")
@UseFilters(HttpExceptionFilter)
@UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
@Roles(UsuarioRole.ADMIN, UsuarioRole.RECEPCIONISTA)

export class ReservasController {
  constructor(private readonly reservasService: ReservasService) {}

  @Get()
  async findAll(
    @CurrentUser() usuarioLogado: JwtPayload,
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedResult<ReservaComHospede>> {
    return this.reservasService.findAll(usuarioLogado.pousadaId, paginationDto);
  }

  @Get("checar-conflito")
  async checarConflito(
    @CurrentUser() usuarioLogado: JwtPayload,
    @Query("quartoId") quartoId: string,
    @Query("dataInicio") dataInicio: string,
    @Query("dataFim") dataFim: string,
  ) {
    return this.reservasService.checarConflito(usuarioLogado.pousadaId, quartoId, dataInicio, dataFim);
  }

  @Get("sinais-pendentes")
  async sinaisPendentes(@CurrentUser() usuarioLogado: JwtPayload): Promise<SinalPendente[]> {
    return this.reservasService.sinaisPendentes(usuarioLogado.pousadaId);
  }

  @Get(":id")
  async findOne(@Param("id") id: string): Promise<ReservaComHospede> {
    return this.reservasService.findOne(id);
  }

  @Post()
  async create(@Body() createReservaDto: CreateReservaDto) {
    return this.reservasService.create(createReservaDto);
  }

  @Patch(":id/sinal")
  async definirSinal(
    @CurrentUser() usuarioLogado: JwtPayload,
    @Param("id") id: string,
    @Body() dto: DefinirSinalDto,
  ): Promise<ReservaComHospede> {
    return this.reservasService.definirSinal(usuarioLogado.pousadaId, id, dto);
  }

  @Patch(":id/sinal/confirmar-pagamento")
  async confirmarPagamentoSinal(
    @CurrentUser() usuarioLogado: JwtPayload,
    @Param("id") id: string,
    @Body() dto: ConfirmarPagamentoDto,
  ): Promise<ConfirmacaoPagamento> {
    return this.reservasService.confirmarPagamentoSinal(usuarioLogado.pousadaId, id, dto);
  }

  @Patch(":id/restante/confirmar-pagamento")
  async confirmarPagamentoRestante(
    @CurrentUser() usuarioLogado: JwtPayload,
    @Param("id") id: string,
    @Body() dto: ConfirmarPagamentoDto,
  ): Promise<ConfirmacaoPagamento> {
    return this.reservasService.confirmarPagamentoRestante(usuarioLogado.pousadaId, id, dto);
  }

  @Post(":id/sinal/comprovante")
  @UseInterceptors(FileInterceptor("arquivo", { limits: { fileSize: TETO_MULTER_COMPROVANTE } }))
  async anexarComprovanteSinal(
    @CurrentUser() usuarioLogado: JwtPayload,
    @Param("id") id: string,
    @UploadedFile(pipeArquivoComprovante()) arquivo: Express.Multer.File,
  ): Promise<ReservaComHospede> {
    return this.reservasService.anexarComprovanteSinal(usuarioLogado.pousadaId, id, arquivo);
  }

  @Post(":id/restante/comprovante")
  @UseInterceptors(FileInterceptor("arquivo", { limits: { fileSize: TETO_MULTER_COMPROVANTE } }))
  async anexarComprovanteRestante(
    @CurrentUser() usuarioLogado: JwtPayload,
    @Param("id") id: string,
    @UploadedFile(pipeArquivoComprovante()) arquivo: Express.Multer.File,
  ): Promise<ReservaComHospede> {
    return this.reservasService.anexarComprovanteRestante(usuarioLogado.pousadaId, id, arquivo);
  }

  @Delete(":id/sinal/comprovante")
  async removerComprovanteSinal(
    @CurrentUser() usuarioLogado: JwtPayload,
    @Param("id") id: string,
  ): Promise<ReservaComHospede> {
    return this.reservasService.removerComprovanteSinal(usuarioLogado.pousadaId, id);
  }

  @Delete(":id/restante/comprovante")
  async removerComprovanteRestante(
    @CurrentUser() usuarioLogado: JwtPayload,
    @Param("id") id: string,
  ): Promise<ReservaComHospede> {
    return this.reservasService.removerComprovanteRestante(usuarioLogado.pousadaId, id);
  }

  @Post(":id/sinal/cobrar")
  async cobrarSinal(
    @CurrentUser() usuarioLogado: JwtPayload,
    @Param("id") id: string,
  ): Promise<{ enviado: boolean }> {
    return this.reservasService.cobrarSinalWhatsapp(usuarioLogado.pousadaId, id);
  }
}
