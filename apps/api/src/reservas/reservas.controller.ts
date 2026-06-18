import { Body, Controller, Get, Param, Post, UseFilters } from "@nestjs/common";
import { ReservasService, type ReservaComHospede } from "./reservas.service";
import { CreateReservaDto } from "./dto/create-reserva.dto";
import { ReservasExceptionFilter } from "./exceptions/reservas.exceptionFilter";

@Controller("api/reservas")
@UseFilters(ReservasExceptionFilter)
export class ReservasController {
  constructor(private readonly reservasService: ReservasService) {}

  @Get()
  async findAll(): Promise<ReservaComHospede[]> {
    return this.reservasService.findAll();
  }

  @Get(":id")
  async findOne(@Param("id") id: string): Promise<ReservaComHospede> {
    return this.reservasService.findOne(id);
  }

  @Post()
  async create(@Body() createReservaDto: CreateReservaDto) {
    return this.reservasService.create(createReservaDto);
  }
}
