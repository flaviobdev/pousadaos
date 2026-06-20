import { IsEmail, IsEnum, IsOptional, IsString } from "class-validator";
import { UsuarioRole } from "../../generated/prisma/client";

export class UpdateUsuarioDto {
  @IsString()
  @IsOptional()
  nome?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsEnum(UsuarioRole)
  @IsOptional()
  role?: UsuarioRole;
}
