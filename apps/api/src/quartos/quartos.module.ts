import { Module } from "@nestjs/common";
import { QuartosController } from "./quartos.controller";
import { QuartosService } from "./quartos.service";

@Module({
  controllers: [QuartosController],
  providers: [QuartosService],
})
export class QuartosModule {}
