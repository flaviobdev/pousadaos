import { IsDateString, IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { OrigemBloqueio } from "../../generated/prisma/client";

export class CreateBloqueioExternoDto {
  @IsString()
  @IsNotEmpty()
  quartoId!: string;

  @IsDateString()
  dataInicio!: string;

  @IsDateString()
  dataFim!: string;

  @IsEnum(OrigemBloqueio)
  origem!: OrigemBloqueio;

  @IsString()
  @IsOptional()
  observacao?: string;
}
