import { Module } from "@nestjs/common";
import { ThrottlerModule } from "@nestjs/throttler";
import { AuthModule } from "../auth/auth.module";
import { AuditoriaModule } from "../auditoria/auditoria.module";
import { PainelInternoAuthController } from "./auth/painel-interno-auth.controller";
import { PousadasAdminController } from "./pousadas-admin.controller";
import { PousadasAdminService } from "./pousadas-admin.service";

@Module({
  imports: [
    AuthModule,
    AuditoriaModule,
    // Rate limit agressivo só pra rota de login deste painel — não é um APP_GUARD global,
    // então o resto da API (login normal das pousadas, etc.) não é afetado.
    ThrottlerModule.forRoot([{ ttl: 900_000, limit: 5 }]),
  ],
  controllers: [PainelInternoAuthController, PousadasAdminController],
  providers: [PousadasAdminService],
})
export class PainelInternoModule {}
