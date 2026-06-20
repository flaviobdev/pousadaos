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

  @IsNumber()
  valorTotal!: number;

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
