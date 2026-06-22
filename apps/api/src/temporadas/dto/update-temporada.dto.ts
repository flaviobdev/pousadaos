import { IsBoolean, IsDateString, IsEnum, IsOptional, IsString } from "class-validator";
import { TipoTemporada } from "../../generated/prisma/client";

export class UpdateTemporadaDto {
  @IsString()
  @IsOptional()
  nome?: string;

  @IsEnum(TipoTemporada)
  @IsOptional()
  tipo?: TipoTemporada;

  @IsDateString()
  @IsOptional()
  dataInicio?: string;

  @IsDateString()
  @IsOptional()
  dataFim?: string;

  @IsBoolean()
  @IsOptional()
  ativa?: boolean;
}
