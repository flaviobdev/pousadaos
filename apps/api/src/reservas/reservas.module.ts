import { Module } from "@nestjs/common";
import { ReservasController } from "./reservas.controller";
import { ReservasService } from "./reservas.service";
import { WhatsappModule } from "src/whatsapp/whatsapp.module";
import { BloqueiosExternosModule } from "src/bloqueios-externos/bloqueios-externos.module";
import { CloudinaryModule } from "src/cloudinary/cloudinary.module";
import { AuditoriaModule } from "src/auditoria/auditoria.module";
import { TemporadasModule } from "src/temporadas/temporadas.module";

@Module({
  imports: [WhatsappModule, BloqueiosExternosModule, CloudinaryModule, AuditoriaModule, TemporadasModule],
  controllers: [ReservasController],
  providers: [ReservasService],
  exports: [ReservasService],
})
export class ReservasModule {}
