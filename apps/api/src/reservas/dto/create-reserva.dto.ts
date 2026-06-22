import { IsDateString, IsIn, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class CreateReservaDto {
  @IsDateString()
  checkIn!: string; // ISO date (yyyy-mm-dd)

  @IsDateString()
  checkOut!: string; // ISO date (yyyy-mm-dd)

  @IsNumber()
  numHospedes!: number;

  @IsIn(["confirmada", "em-andamento", "finalizada", "cancelada"])
  status!: "confirmada" | "em-andamento" | "finalizada" | "cancelada";

  @IsIn(["direto", "booking", "airbnb", "whatsapp"])
  canal!: "direto" | "booking" | "airbnb" | "whatsapp";

  @IsIn(["pago", "parcial", "pendente"])
  statusPagamento!: "pago" | "parcial" | "pendente";

  // Opcional: vazio/ausente significa "calcular pela tarifa de temporada vigente" (ver
  // ReservasService#create + TemporadasService#getPrecoParaDatas). Se vier um valor > 0, o
  // backend respeita exatamente o que foi enviado (recepção/admin pode dar desconto).
  @IsNumber()
  @IsOptional()
  valorTotal?: number;

  @IsString()
  @IsOptional()
  observacoes?: string;

  @IsString()
  @IsNotEmpty()
  quartoId!: string;

  @IsString()
  @IsNotEmpty()
  hospedeId!: string;

  @IsString()
  @IsNotEmpty()
  pousadaId!: string;
}
