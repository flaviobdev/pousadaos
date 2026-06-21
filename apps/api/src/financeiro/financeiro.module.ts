import { Module } from "@nestjs/common";
import { FinanceiroController } from "./financeiro.controller";
import { FinanceiroService } from "./financeiro.service";
import { RelatorioExportacaoService } from "./relatorio-exportacao.service";
import { AuditoriaModule } from "../auditoria/auditoria.module";

@Module({
  imports: [AuditoriaModule],
  controllers: [FinanceiroController],
  providers: [FinanceiroService, RelatorioExportacaoService],
  exports: [FinanceiroService],
})
export class FinanceiroModule {}
