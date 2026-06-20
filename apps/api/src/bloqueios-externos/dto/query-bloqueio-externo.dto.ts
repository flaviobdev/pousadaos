import { IsDateString, IsOptional, IsString } from "class-validator";

export class QueryBloqueioExternoDto {
  @IsString()
  @IsOptional()
  quartoId?: string;

  @IsDateString()
  @IsOptional()
  dataInicio?: string;

  @IsDateString()
  @IsOptional()
  dataFim?: string;
}
