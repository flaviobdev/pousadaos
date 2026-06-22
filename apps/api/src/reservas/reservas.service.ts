import { HttpStatus, Injectable } from "@nestjs/common";
import type { Reserva } from "@saas-turismo/types";
import type { CanalReserva, StatusPagamento, StatusReserva } from "src/generated/prisma/enums";
import { PrismaService } from "src/prisma/prisma.service";
import { AppException } from "src/common/exceptions/app.exception";
import { PaginationDto } from "src/common/dto/pagination.dto";
import type { PaginatedResult } from "src/common/interfaces/paginated-result.interface";
import { CreateReservaDto } from "./dto/create-reserva.dto";
import type { Hospede, Reserva as ReservaModel } from "src/generated/prisma/client";
import { WhatsappService } from "src/whatsapp/whatsapp.service";
import { BloqueiosExternosService } from "src/bloqueios-externos/bloqueios-externos.service";
import type { OrigemBloqueio } from "src/generated/prisma/enums";
import { DefinirSinalDto } from "./dto/definir-sinal.dto";
import { ConfirmarPagamentoDto } from "./dto/confirmar-pagamento.dto";
import { CloudinaryService } from "src/cloudinary/cloudinary.service";
import { TemporadasService, type TemporadaDetectada } from "src/temporadas/temporadas.service";

export interface SinalReserva {
  valorSinal: number | null;
  sinalPago: boolean;
  dataPagamentoSinal: string | null;
  comprovanteSinalUrl: string | null;
  prazoSinal: string | null;
  valorRestante: number | null;
  restantePago: boolean;
  dataPagamentoRestante: string | null;
  comprovanteRestanteUrl: string | null;
  formaPagamentoSinal: string | null;
  formaPagamentoRestante: string | null;
  sinalVencido: boolean;
}

export interface ConfirmacaoPagamento {
  reserva: ReservaComHospede;
  aviso?: string;
}

export type ReservaComHospede = Reserva & { hospede: string; telefone: string } & SinalReserva;

export interface SinalPendente {
  id: string;
  hospedeNome: string;
  quartoNome: string;
  valorSinal: number;
  prazoSinal: string | null;
  sinalVencido: boolean;
}

export interface AvisoOverbooking {
  tipo: "possivel_overbooking";
  mensagem: string;
  bloqueioId: string;
}

export type ReservaCriada = ReservaComHospede & {
  aviso?: AvisoOverbooking;
  precoCalculado?: number;
  temporada?: TemporadaDetectada;
};

export interface ConflitoReserva {
  temConflito: boolean;
  bloqueio?: { id: string; origem: OrigemBloqueio; dataInicio: string; dataFim: string; observacao?: string };
}

const ORIGEM_LABEL: Record<OrigemBloqueio, string> = {
  BOOKING: "Booking.com",
  AIRBNB: "Airbnb",
  OUTRO_CANAL: "outro canal",
  MANUTENCAO: "manutenção",
  USO_PROPRIO: "uso próprio",
};

// checkIn/checkOut chegam como "YYYY-MM-DD" e são parseados como meia-noite UTC — formatar em UTC
// evita que o fuso do servidor (ex.: America/Sao_Paulo, UTC-3) jogue a data um dia pra trás.
function formatarDataBR(data: Date): string {
  return data.toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

const STATUS_RESERVA: Record<StatusReserva, Reserva["status"]> = {
  CONFIRMADA: "confirmada",
  HOSPEDADO: "em-andamento",
  FINALIZADA: "finalizada",
  CANCELADA: "cancelada",
};

const STATUS_PAGAMENTO: Record<StatusPagamento, Reserva["statusPagamento"]> = {
  PAGO: "pago",
  PAGO_PARCIAL: "parcial",
  PENDENTE: "pendente",
  CANCELADO: "pendente",
};

const CANAL_RESERVA: Record<CanalReserva, Reserva["canal"]> = {
  DIRETO: "direto",
  BOOKING: "booking",
  AIRBNB: "airbnb",
  WHATSAPP: "whatsapp",
  TELEFONE: "whatsapp",
  OUTRO: "whatsapp",
};

const STATUS_RESERVA_PARA_PRISMA: Record<Reserva["status"], StatusReserva> = {
  confirmada: "CONFIRMADA",
  "em-andamento": "HOSPEDADO",
  finalizada: "FINALIZADA",
  cancelada: "CANCELADA",
};

const STATUS_PAGAMENTO_PARA_PRISMA: Record<Reserva["statusPagamento"], StatusPagamento> = {
  pago: "PAGO",
  parcial: "PAGO_PARCIAL",
  pendente: "PENDENTE",
};

const CANAL_RESERVA_PARA_PRISMA: Record<Reserva["canal"], CanalReserva> = {
  direto: "DIRETO",
  booking: "BOOKING",
  airbnb: "AIRBNB",
  whatsapp: "WHATSAPP",
};

function calcularSinalVencido(prazoSinal: Date | null, sinalPago: boolean): boolean {
  return Boolean(prazoSinal && !sinalPago && prazoSinal < new Date());
}

function derivarPagamento(sinalPago: boolean, restantePago: boolean): StatusPagamento {
  if (sinalPago && restantePago) return "PAGO";
  if (sinalPago) return "PAGO_PARCIAL";
  return "PENDENTE";
}

function mapReserva(reserva: ReservaModel & { hospede: Hospede }): ReservaComHospede {
  return {
    id: reserva.id,
    quartoId: reserva.quartoId,
    hospedeId: reserva.hospedeId,
    hospede: reserva.hospede.nome,
    telefone: reserva.hospede.telefone,
    numHospedes: reserva.numeroHospedes,
    checkIn: reserva.dataEntrada.toISOString(),
    checkOut: reserva.dataSaida.toISOString(),
    valorTotal: reserva.valorTotal.toNumber(),
    statusPagamento: STATUS_PAGAMENTO[reserva.pagamento],
    status: STATUS_RESERVA[reserva.status],
    canal: CANAL_RESERVA[reserva.canal],
    observacoes: reserva.observacoes ?? undefined,
    valorSinal: reserva.valorSinal?.toNumber() ?? null,
    sinalPago: reserva.sinalPago,
    dataPagamentoSinal: reserva.dataPagamentoSinal?.toISOString() ?? null,
    comprovanteSinalUrl: reserva.comprovanteSinalUrl ?? null,
    prazoSinal: reserva.prazoSinal?.toISOString() ?? null,
    valorRestante: reserva.valorRestante?.toNumber() ?? null,
    restantePago: reserva.restantePago,
    dataPagamentoRestante: reserva.dataPagamentoRestante?.toISOString() ?? null,
    comprovanteRestanteUrl: reserva.comprovanteRestanteUrl ?? null,
    formaPagamentoSinal: reserva.formaPagamentoSinal ?? null,
    formaPagamentoRestante: reserva.formaPagamentoRestante ?? null,
    sinalVencido: calcularSinalVencido(reserva.prazoSinal, reserva.sinalPago),
  };
}

@Injectable()
export class ReservasService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly whatsappService: WhatsappService,
    private readonly bloqueiosExternosService: BloqueiosExternosService,
    private readonly cloudinaryService: CloudinaryService,
    private readonly temporadasService: TemporadasService,
  ) { }

  async findAll(pousadaId: string, paginationDto: PaginationDto): Promise<PaginatedResult<ReservaComHospede>> {
    const { limit, offset } = paginationDto;
    const where = { pousadaId };

    // Mesmo critério do HospedesService: sem limit/offset, devolve tudo (dashboard, calendário e
    // verificação de conflito de datas precisam da lista completa, não de uma página).
    const [reservas, total] = await Promise.all([
      this.prismaService.reserva.findMany({
        where,
        include: { hospede: true },
        orderBy: { dataEntrada: "asc" },
        ...(limit !== undefined ? { take: limit } : {}),
        ...(offset !== undefined ? { skip: offset } : {}),
      }),
      this.prismaService.reserva.count({ where }),
    ]);

    return { data: reservas.map(mapReserva), total, limit: limit ?? total, offset: offset ?? 0 };
  }

  async findOne(id: string): Promise<ReservaComHospede> {
    const reserva = await this.prismaService.reserva.findUnique({
      where: {
        id,
      },
      include: { hospede: true },
    })

    if (!reserva) {
      throw new AppException("Reserva não encontrada", HttpStatus.NOT_FOUND);
    }

    return mapReserva(reserva);
  }

  async checarConflito(pousadaId: string, quartoId: string, dataInicio: string, dataFim: string): Promise<ConflitoReserva> {
    const quarto = await this.prismaService.quarto.findUnique({ where: { id: quartoId } });

    if (!quarto || quarto.pousadaId !== pousadaId) {
      throw new AppException("Quarto não encontrado", HttpStatus.NOT_FOUND);
    }

    const bloqueio = await this.bloqueiosExternosService.findConflito(
      quartoId,
      new Date(dataInicio),
      new Date(dataFim),
    );

    if (!bloqueio) {
      return { temConflito: false };
    }

    return {
      temConflito: true,
      bloqueio: {
        id: bloqueio.id,
        origem: bloqueio.origem,
        dataInicio: bloqueio.dataInicio.toISOString(),
        dataFim: bloqueio.dataFim.toISOString(),
        observacao: bloqueio.observacao ?? undefined,
      },
    };
  }

  async create(createReservaDto: CreateReservaDto): Promise<ReservaCriada> {


    const quarto = await this.prismaService.quarto.findUnique({
      where: {
        id: createReservaDto.quartoId,
      },
    });


    const pousada = await this.prismaService.pousada.findUnique({
      where: {
        id: createReservaDto.pousadaId,
      },
    });

    if (!quarto) {
      throw new AppException("Quarto não encontrado", HttpStatus.NOT_FOUND);
    }

    if (!pousada) {
      throw new AppException("Pousada não encontrada", HttpStatus.NOT_FOUND);
    }

    if (quarto.pousadaId !== createReservaDto.pousadaId) {
      throw new AppException("O quarto não pertence à pousada informada", HttpStatus.BAD_REQUEST);
    }

    const checkIn = new Date(createReservaDto.checkIn);
    const checkOut = new Date(createReservaDto.checkOut);

    if (checkOut <= checkIn) {
      throw new AppException(
        "A data de saída deve ser maior que a data de entrada",
        HttpStatus.BAD_REQUEST,
      );
    }

    const quartoOcupado = await this.prismaService.reserva.findFirst({
      where: {
        quartoId: createReservaDto.quartoId,
        dataEntrada: {
          lt: checkOut,
        },
        dataSaida: {
          gt: checkIn,
        },
      },
    });

    if (quartoOcupado) {
      throw new AppException(
        "Quarto já está reservado para as datas selecionadas",
        HttpStatus.FORBIDDEN,
      );
    }

    const precoCalculado = await this.temporadasService.getPrecoParaDatas(
      createReservaDto.quartoId,
      createReservaDto.checkIn,
      createReservaDto.checkOut,
    );
    // Vazio/zero do cliente = calcular pela tarifa de temporada; valor > 0 enviado = respeitar
    // como está (recepção/admin pode dar desconto manualmente).
    const valorTotal = createReservaDto.valorTotal && createReservaDto.valorTotal > 0
      ? createReservaDto.valorTotal
      : precoCalculado.precoTotal;

    const hospede = await this.prismaService.hospede.findUnique({
      where: { id: createReservaDto.hospedeId },
    });

    if (!hospede) {
      throw new AppException("Hóspede não encontrado", HttpStatus.NOT_FOUND);
    }

    if (hospede.pousadaId !== createReservaDto.pousadaId) {
      throw new AppException("O hóspede não pertence à pousada informada", HttpStatus.BAD_REQUEST);
    }

    const novaReserva = await this.prismaService.reserva.create({
      data: {
        quartoId: createReservaDto.quartoId,
        hospedeId: hospede.id,
        pousadaId: createReservaDto.pousadaId,
        numeroHospedes: createReservaDto.numHospedes,
        dataEntrada: new Date(createReservaDto.checkIn),
        dataSaida: new Date(createReservaDto.checkOut),
        valorTotal,
        pagamento: STATUS_PAGAMENTO_PARA_PRISMA[createReservaDto.statusPagamento],
        status: STATUS_RESERVA_PARA_PRISMA[createReservaDto.status],
        canal: CANAL_RESERVA_PARA_PRISMA[createReservaDto.canal],
        observacoes: createReservaDto.observacoes,
      },
    });



    if (pousada.whatsappAtivo && (await this.whatsappService.status(pousada.id)) === "open") {
      try {
        await this.whatsappService.enviarTexto(
          createReservaDto.pousadaId,
          hospede.telefone,
          `Olá ${hospede.nome}, sua reserva para o quarto ${quarto.nome} de ${formatarDataBR(checkIn)} a ${formatarDataBR(checkOut)} foi criada com sucesso!\n\n *Aguardamos sua chegada!*`
        );
      } catch (error) {
        console.error("Erro ao enviar mensagem via WhatsApp:", error);
      }
    }

    const reservaCriada: ReservaCriada = {
      ...mapReserva({ ...novaReserva, hospede }),
      precoCalculado: precoCalculado.precoTotal,
      temporada: precoCalculado.temporadaDetectada,
    };

    const bloqueioConflitante = await this.bloqueiosExternosService.findConflito(
      createReservaDto.quartoId,
      checkIn,
      checkOut,
    );

    if (!bloqueioConflitante) {
      return reservaCriada;
    }

    return {
      ...reservaCriada,
      aviso: {
        tipo: "possivel_overbooking",
        mensagem: `Esse quarto já está bloqueado para essas datas (origem: ${ORIGEM_LABEL[bloqueioConflitante.origem]}). Confirme se ainda está disponível antes de prosseguir.`,
        bloqueioId: bloqueioConflitante.id,
      },
    };
  }

  private async buscarReservaComHospede(pousadaId: string, id: string) {
    const reserva = await this.prismaService.reserva.findUnique({
      where: { id },
      include: { hospede: true },
    });

    if (!reserva || reserva.pousadaId !== pousadaId) {
      throw new AppException("Reserva não encontrada", HttpStatus.NOT_FOUND);
    }

    return reserva;
  }

  async definirSinal(pousadaId: string, id: string, dto: DefinirSinalDto): Promise<ReservaComHospede> {
    const reserva = await this.buscarReservaComHospede(pousadaId, id);
    const valorTotal = reserva.valorTotal.toNumber();

    if (dto.valorSinal > valorTotal) {
      throw new AppException("O valor do sinal não pode ser maior que o valor total", HttpStatus.BAD_REQUEST);
    }

    const atualizada = await this.prismaService.reserva.update({
      where: { id },
      data: {
        valorSinal: dto.valorSinal,
        valorRestante: valorTotal - dto.valorSinal,
        prazoSinal: dto.prazoSinal ? new Date(dto.prazoSinal) : null,
      },
      include: { hospede: true },
    });

    return mapReserva(atualizada);
  }

  async confirmarPagamentoSinal(
    pousadaId: string,
    id: string,
    dto: ConfirmarPagamentoDto,
  ): Promise<ConfirmacaoPagamento> {
    const reserva = await this.buscarReservaComHospede(pousadaId, id);

    if (reserva.valorSinal === null) {
      throw new AppException("Defina o valor do sinal antes de confirmar o pagamento", HttpStatus.BAD_REQUEST);
    }

    // dto.comprovanteUrl só sobrescreve se vier preenchido — senão preserva o comprovante já
    // anexado via upload (POST .../sinal/comprovante), que não passa por aqui.
    const comprovanteSinalUrl = dto.comprovanteUrl ?? reserva.comprovanteSinalUrl;

    const atualizada = await this.prismaService.reserva.update({
      where: { id },
      data: {
        sinalPago: true,
        dataPagamentoSinal: new Date(),
        formaPagamentoSinal: dto.formaPagamento,
        comprovanteSinalUrl,
        pagamento: derivarPagamento(true, reserva.restantePago),
      },
      include: { hospede: true },
    });

    return {
      reserva: mapReserva(atualizada),
      aviso: comprovanteSinalUrl ? undefined : "Pagamento confirmado sem comprovante anexado",
    };
  }

  async confirmarPagamentoRestante(
    pousadaId: string,
    id: string,
    dto: ConfirmarPagamentoDto,
  ): Promise<ConfirmacaoPagamento> {
    const reserva = await this.buscarReservaComHospede(pousadaId, id);

    if (!reserva.sinalPago) {
      throw new AppException("Confirme o pagamento do sinal antes do restante", HttpStatus.BAD_REQUEST);
    }

    const comprovanteRestanteUrl = dto.comprovanteUrl ?? reserva.comprovanteRestanteUrl;

    const atualizada = await this.prismaService.reserva.update({
      where: { id },
      data: {
        restantePago: true,
        dataPagamentoRestante: new Date(),
        formaPagamentoRestante: dto.formaPagamento,
        comprovanteRestanteUrl,
        pagamento: derivarPagamento(true, true),
      },
      include: { hospede: true },
    });

    return {
      reserva: mapReserva(atualizada),
      aviso: comprovanteRestanteUrl ? undefined : "Pagamento confirmado sem comprovante anexado",
    };
  }

  async anexarComprovanteSinal(
    pousadaId: string,
    id: string,
    arquivo: Express.Multer.File,
  ): Promise<ReservaComHospede> {
    const reserva = await this.buscarReservaComHospede(pousadaId, id);

    if (reserva.comprovanteSinalPublicId) {
      await this.cloudinaryService.deleteFile(reserva.comprovanteSinalPublicId);
    }

    const arquivoEnviado = await this.cloudinaryService.uploadFile(
      arquivo.buffer,
      `pousadaos/comprovantes/${pousadaId}`,
    );

    const atualizada = await this.prismaService.reserva.update({
      where: { id },
      data: { comprovanteSinalUrl: arquivoEnviado.url, comprovanteSinalPublicId: arquivoEnviado.publicId },
      include: { hospede: true },
    });

    return mapReserva(atualizada);
  }

  async anexarComprovanteRestante(
    pousadaId: string,
    id: string,
    arquivo: Express.Multer.File,
  ): Promise<ReservaComHospede> {
    const reserva = await this.buscarReservaComHospede(pousadaId, id);

    if (reserva.comprovanteRestantePublicId) {
      await this.cloudinaryService.deleteFile(reserva.comprovanteRestantePublicId);
    }

    const arquivoEnviado = await this.cloudinaryService.uploadFile(
      arquivo.buffer,
      `pousadaos/comprovantes/${pousadaId}`,
    );

    const atualizada = await this.prismaService.reserva.update({
      where: { id },
      data: {
        comprovanteRestanteUrl: arquivoEnviado.url,
        comprovanteRestantePublicId: arquivoEnviado.publicId,
      },
      include: { hospede: true },
    });

    return mapReserva(atualizada);
  }

  async removerComprovanteSinal(pousadaId: string, id: string): Promise<ReservaComHospede> {
    const reserva = await this.buscarReservaComHospede(pousadaId, id);

    if (reserva.comprovanteSinalPublicId) {
      await this.cloudinaryService.deleteFile(reserva.comprovanteSinalPublicId);
    }

    const atualizada = await this.prismaService.reserva.update({
      where: { id },
      data: { comprovanteSinalUrl: null, comprovanteSinalPublicId: null },
      include: { hospede: true },
    });

    return mapReserva(atualizada);
  }

  async removerComprovanteRestante(pousadaId: string, id: string): Promise<ReservaComHospede> {
    const reserva = await this.buscarReservaComHospede(pousadaId, id);

    if (reserva.comprovanteRestantePublicId) {
      await this.cloudinaryService.deleteFile(reserva.comprovanteRestantePublicId);
    }

    const atualizada = await this.prismaService.reserva.update({
      where: { id },
      data: { comprovanteRestanteUrl: null, comprovanteRestantePublicId: null },
      include: { hospede: true },
    });

    return mapReserva(atualizada);
  }

  async sinaisPendentes(pousadaId: string): Promise<SinalPendente[]> {
    const reservas = await this.prismaService.reserva.findMany({
      where: { pousadaId, valorSinal: { not: null }, sinalPago: false },
      include: { hospede: true, quarto: true },
    });

    return reservas
      .map((reserva) => ({
        id: reserva.id,
        hospedeNome: reserva.hospede.nome,
        quartoNome: reserva.quarto.nome,
        valorSinal: reserva.valorSinal!.toNumber(),
        prazoSinal: reserva.prazoSinal?.toISOString() ?? null,
        sinalVencido: calcularSinalVencido(reserva.prazoSinal, reserva.sinalPago),
      }))
      .sort((a, b) => {
        if (!a.prazoSinal) return 1;
        if (!b.prazoSinal) return -1;
        return a.prazoSinal.localeCompare(b.prazoSinal);
      });
  }

  async cobrarSinalWhatsapp(pousadaId: string, id: string): Promise<{ enviado: boolean }> {
    const reserva = await this.buscarReservaComHospede(pousadaId, id);

    if (reserva.valorSinal === null) {
      throw new AppException("Defina o valor do sinal antes de cobrar pelo WhatsApp", HttpStatus.BAD_REQUEST);
    }

    const pousada = await this.prismaService.pousada.findUnique({ where: { id: pousadaId } });
    if (!pousada?.chavePix) {
      throw new AppException("Cadastre sua chave Pix em Configurações para cobrar sinal pelo WhatsApp", HttpStatus.BAD_REQUEST);
    }

    const valorFormatado = reserva.valorSinal.toNumber().toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
    const prazoTexto = reserva.prazoSinal ? ` até ${formatarDataBR(reserva.prazoSinal)}` : "";
    const favorecidoTexto = pousada.nomeFavorecidoPix ? ` (${pousada.nomeFavorecidoPix})` : "";

    await this.whatsappService.enviarTexto(
      pousadaId,
      reserva.hospede.telefone,
      `Olá ${reserva.hospede.nome}! Para confirmar sua reserva, pedimos um sinal de ${valorFormatado}${prazoTexto}.\n\nChave Pix: ${pousada.chavePix}${favorecidoTexto}\n\nApós o pagamento, é só enviar o comprovante aqui mesmo. Obrigado!`,
    );

    return { enviado: true };
  }
}
