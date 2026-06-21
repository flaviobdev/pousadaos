import { Module } from "@nestjs/common";
import { QuartosController } from "./quartos.controller";
import { QuartosService } from "./quartos.service";
import { PrismaModule } from "src/prisma/prisma.module";

@Module({
  imports: [PrismaModule],
  controllers: [QuartosController],
  providers: [QuartosService],
  exports: [QuartosService],
})
export class QuartosModule {}
