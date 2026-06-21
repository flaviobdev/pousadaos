import { Module } from "@nestjs/common";
import { BloqueiosExternosController } from "./bloqueios-externos.controller";
import { BloqueiosExternosService } from "./bloqueios-externos.service";
import { PrismaModule } from "src/prisma/prisma.module";
import { AuditoriaModule } from "src/auditoria/auditoria.module";

@Module({
  imports: [PrismaModule, AuditoriaModule],
  controllers: [BloqueiosExternosController],
  providers: [BloqueiosExternosService],
  exports: [BloqueiosExternosService],
})
export class BloqueiosExternosModule {}
