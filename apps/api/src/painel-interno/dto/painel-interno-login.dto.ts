import { IsEmail, IsNotEmpty } from "class-validator";

export class PainelInternoLoginDto {
  @IsEmail()
  email!: string;

  @IsNotEmpty()
  senha!: string;
}
