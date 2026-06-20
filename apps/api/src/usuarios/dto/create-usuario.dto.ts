import { IsEmail, IsEnum, IsNotEmpty, IsString } from "class-validator";
import { UsuarioRole } from "../../generated/prisma/client";

export class CreateUsuarioDto {
  @IsString()
  @IsNotEmpty()
  nome!: string;

  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsEnum(UsuarioRole)
  @IsNotEmpty()
  role!: UsuarioRole;
}
