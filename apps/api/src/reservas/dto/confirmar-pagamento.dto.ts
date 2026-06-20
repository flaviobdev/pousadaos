import { IsIn, IsOptional, IsString } from "class-validator";

export const FORMAS_PAGAMENTO = ["PIX", "DINHEIRO", "CARTAO", "TRANSFERENCIA"] as const;
export type FormaPagamento = (typeof FORMAS_PAGAMENTO)[number];

export class ConfirmarPagamentoDto {
  @IsIn(FORMAS_PAGAMENTO)
  formaPagamento!: FormaPagamento;

  @IsString()
  @IsOptional()
  comprovanteUrl?: string;
}
