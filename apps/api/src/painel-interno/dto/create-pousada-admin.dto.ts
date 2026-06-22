import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { CicloCobranca } from "../../generated/prisma/client";

export class CreatePousadaAdminDto {
  @IsString()
  @IsNotEmpty()
  nome!: string;

  @IsString()
  @IsNotEmpty()
  cidade!: string;

  @IsString()
  @IsNotEmpty()
  estado!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  telefone!: string;

  @IsString()
  @IsOptional()
  chavePix?: string;

  @IsEnum(CicloCobranca)
  cicloCobranca!: CicloCobranca;

  @IsString()
  @IsNotEmpty()
  adminNome!: string;

  @IsEmail()
  adminEmail!: string;
}
