import { Controller, Get } from "@nestjs/common";
import type { Reserva } from "@saas-turismo/types";
import { ReservasService } from "./reservas.service";

@Controller("reservas")
export class ReservasController {
  constructor(private readonly reservasService: ReservasService) {}

  @Get()
  findAll(): Reserva[] {
    return this.reservasService.findAll();
  }
}
