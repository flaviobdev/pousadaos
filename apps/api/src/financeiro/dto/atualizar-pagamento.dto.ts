import { IsIn, IsNumber, IsOptional } from "class-validator";

export type StatusPagamentoEditavel = "PENDENTE" | "PAGO_PARCIAL" | "PAGO";

export class AtualizarPagamentoDto {
  @IsIn(["PENDENTE", "PAGO_PARCIAL", "PAGO"])
  pagamento!: StatusPagamentoEditavel;

  @IsNumber()
  @IsOptional()
  valorPago?: number;
}
