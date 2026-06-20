import { IsNotEmpty, IsString } from "class-validator";

export class TestMensagemDto {
  @IsString()
  @IsNotEmpty()
  numero!: string;

  @IsString()
  @IsNotEmpty()
  mensagem!: string;
}
