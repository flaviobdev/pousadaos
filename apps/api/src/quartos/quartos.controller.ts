import { Controller, Get } from "@nestjs/common";
import type { Quarto } from "@saas-turismo/types";
import { QuartosService } from "./quartos.service";

@Controller("api/quartos")
export class QuartosController {
  constructor(private readonly quartosService: QuartosService) {}

  @Get()
  async findAll(): Promise<Quarto[]> {
    return this.quartosService.findAll();
  }
}
