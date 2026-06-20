import { IsEmail, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateHospedeDto {
  @IsString()
  @IsNotEmpty()
  nome!: string;

  @IsString()
  @IsNotEmpty()
  telefone!: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  cpf?: string;

  @IsString()
  @IsOptional()
  observacoes?: string;
}
