import { IsDateString, IsIn } from "class-validator";

export class ExportarRelatorioDto {
  @IsDateString()
  inicio!: string;

  @IsDateString()
  fim!: string;

  @IsIn(["pdf", "xlsx", "csv"])
  formato!: "pdf" | "xlsx" | "csv";
}
