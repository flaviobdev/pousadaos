import { IsBoolean, IsOptional, IsString } from "class-validator";

export class UpdateWhatsappDto {
  @IsString()
  @IsOptional()
  whatsappNumero?: string;

  @IsBoolean()
  @IsOptional()
  whatsappAtivo?: boolean;
}
