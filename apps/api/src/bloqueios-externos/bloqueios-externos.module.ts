import { Module } from "@nestjs/common";
import { BloqueiosExternosController } from "./bloqueios-externos.controller";
import { BloqueiosExternosService } from "./bloqueios-externos.service";
import { PrismaModule } from "src/prisma/prisma.module";

@Module({
  imports: [PrismaModule],
  controllers: [BloqueiosExternosController],
  providers: [BloqueiosExternosService],
  exports: [BloqueiosExternosService],
})
export class BloqueiosExternosModule {}
