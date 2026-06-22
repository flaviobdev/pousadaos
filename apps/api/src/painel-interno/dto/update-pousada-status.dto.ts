import { IsEnum } from "class-validator";
import { PousadaStatus } from "../../generated/prisma/client";

export class UpdatePousadaStatusDto {
  @IsEnum(PousadaStatus)
  status!: PousadaStatus;
}
