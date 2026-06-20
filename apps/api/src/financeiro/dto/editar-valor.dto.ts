import { IsNumber, IsOptional, IsString } from "class-validator";

export class EditarValorDto {
  @IsNumber()
  valorTotal!: number;

  @IsString()
  @IsOptional()
  motivo?: string;
}
