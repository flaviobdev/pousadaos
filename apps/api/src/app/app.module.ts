import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { PrismaModule } from "../prisma/prisma.module";
import { ReservasModule } from "../reservas/reservas.module";
import { AuthModule } from "../auth/auth.module";
import { QuartosModule } from "../quartos/quartos.module";
import { UsuariosModule } from "../usuarios/usuarios.module";
import { PousadasModule } from "../pousadas/pousadas.module";
import { FinanceiroModule } from "../financeiro/financeiro.module";
import { WhatsappModule } from "../whatsapp/whatsapp.module";
import { HospedesModule } from "../hospedes/hospedes.module";
import { BloqueiosExternosModule } from "../bloqueios-externos/bloqueios-externos.module";
import { PainelModule } from "../painel/painel.module";
import { AuditoriaModule } from "../auditoria/auditoria.module";
import { PainelInternoModule } from "../painel-interno/painel-interno.module";
import { TemporadasModule } from "../temporadas/temporadas.module";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";

@Module({
  imports: [
    PrismaModule,
    ReservasModule,
    AuthModule,
    QuartosModule,
    UsuariosModule,
    PousadasModule,
    FinanceiroModule,
    WhatsappModule,
    HospedesModule,
    BloqueiosExternosModule,
    PainelModule,
    AuditoriaModule,
    PainelInternoModule,
    TemporadasModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
