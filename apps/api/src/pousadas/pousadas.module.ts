import { Module } from "@nestjs/common";
import { PousadasController } from "./pousadas.controller";
import { PousadasService } from "./pousadas.service";

@Module({
  controllers: [PousadasController],
  providers: [PousadasService],
})
export class PousadasModule {}
