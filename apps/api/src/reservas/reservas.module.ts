import { Module } from "@nestjs/common";
import { ReservasController } from "./reservas.controller";
import { ReservasService } from "./reservas.service";
import { WhatsappModule } from "src/whatsapp/whatsapp.module";
import { BloqueiosExternosModule } from "src/bloqueios-externos/bloqueios-externos.module";

@Module({
  imports: [WhatsappModule, BloqueiosExternosModule],
  controllers: [ReservasController],
  providers: [ReservasService],
  exports: [ReservasService],
})
export class ReservasModule {}
