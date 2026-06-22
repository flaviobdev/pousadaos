import { Module } from "@nestjs/common";
import { TemporadasController } from "./temporadas.controller";
import { TemporadasService } from "./temporadas.service";
import { PrismaModule } from "../prisma/prisma.module";
import { AuditoriaModule } from "../auditoria/auditoria.module";

@Module({
  imports: [PrismaModule, AuditoriaModule],
  controllers: [TemporadasController],
  providers: [TemporadasService],
  exports: [TemporadasService],
})
export class TemporadasModule {}
