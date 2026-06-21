import { Module } from "@nestjs/common";
import { PainelController } from "./painel.controller";
import { PainelService } from "./painel.service";
import { ReservasModule } from "../reservas/reservas.module";
import { QuartosModule } from "../quartos/quartos.module";
import { FinanceiroModule } from "../financeiro/financeiro.module";
import { BloqueiosExternosModule } from "../bloqueios-externos/bloqueios-externos.module";

@Module({
  imports: [ReservasModule, QuartosModule, FinanceiroModule, BloqueiosExternosModule],
  controllers: [PainelController],
  providers: [PainelService],
})
export class PainelModule {}
