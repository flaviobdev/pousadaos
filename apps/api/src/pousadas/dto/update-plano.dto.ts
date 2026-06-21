import { IsEnum } from "class-validator";
import { CicloCobranca } from "../../generated/prisma/client";

export class UpdatePlanoDto {
  @IsEnum(CicloCobranca)
  cicloCobranca!: CicloCobranca;
}
