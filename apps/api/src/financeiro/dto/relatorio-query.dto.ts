import { IsDateString } from "class-validator";

export class RelatorioQueryDto {
  @IsDateString()
  inicio!: string;

  @IsDateString()
  fim!: string;
}
