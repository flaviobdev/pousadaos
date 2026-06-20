import { IsDateString, IsNumber, IsOptional, IsPositive } from "class-validator";

export class DefinirSinalDto {
  @IsNumber()
  @IsPositive()
  valorSinal!: number;

  @IsDateString()
  @IsOptional()
  prazoSinal?: string;
}
