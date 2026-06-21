import { Module } from "@nestjs/common";
import { QuartosController } from "./quartos.controller";
import { QuartosService } from "./quartos.service";
import { PrismaModule } from "src/prisma/prisma.module";
import { AuditoriaModule } from "src/auditoria/auditoria.module";

@Module({
  imports: [PrismaModule, AuditoriaModule],
  controllers: [QuartosController],
  providers: [QuartosService],
  exports: [QuartosService],
})
export class QuartosModule {}
