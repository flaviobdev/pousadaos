import { IsArray, IsEnum, IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';
import { TipoQuarto } from '../../generated/prisma/client';
import { StatusQuarto } from '../../generated/prisma/client';

export class QuartosDto {
    @IsString()
    @IsNotEmpty()
    nome!: string;

    @IsEnum(TipoQuarto)
    @IsNotEmpty()
    categoria!: TipoQuarto;

    @IsNumber()
    @IsNotEmpty()
    @Min(1)
    capacidade!: number;

    @IsNumber()
    @IsNotEmpty()
    @Min(1)
    diaria!: number;

    @IsEnum(StatusQuarto)
    @IsNotEmpty()
    status!: StatusQuarto;

    @IsArray()
    @IsString({ each: true })
    comodidades!: string[];

    @IsString()
    @IsNotEmpty()
    pousadaId!: string;

}
