import { Injectable } from "@nestjs/common";
import type { Reserva } from "@saas-turismo/types";

@Injectable()
export class ReservasService {
  private readonly reservas: Reserva[] = [];

  findAll(): Reserva[] {
    return this.reservas;
  }
}
