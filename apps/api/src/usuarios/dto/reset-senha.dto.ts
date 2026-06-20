import { IsNotEmpty, IsString, MinLength } from "class-validator";

export class ResetSenhaDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  novaSenha!: string;
}
