import { Module } from "@nestjs/common";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { PrismaModule } from "../prisma/prisma.module";
import { ReservasModule } from "../reservas/reservas.module";
import { AuthModule } from "../auth/auth.module";
import { QuartosModule } from "../quartos/quartos.module";

@Module({
  imports: [PrismaModule, ReservasModule, AuthModule, QuartosModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
