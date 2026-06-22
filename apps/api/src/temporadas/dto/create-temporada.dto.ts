import { IsDateString, IsEnum, IsNotEmpty, IsString } from "class-validator";
import { TipoTemporada } from "../../generated/prisma/client";

export class CreateTemporadaDto {
  @IsString()
  @IsNotEmpty()
  nome!: string;

  @IsEnum(TipoTemporada)
  tipo!: TipoTemporada;

  @IsDateString()
  dataInicio!: string;

  @IsDateString()
  dataFim!: string;
}
