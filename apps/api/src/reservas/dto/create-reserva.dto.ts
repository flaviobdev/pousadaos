import { IsDate, IsEmail, IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateReservaDto {
    @IsDate()
    checkIn!: string; // ISO date (yyyy-mm-dd)

    @IsDate()
    checkOut!: string; // ISO date (yyyy-mm-dd)

    @IsNotEmpty()
    @IsString()
    numHospedes!: number;

    @IsNotEmpty()
    @IsString()
    status!: "confirmada" | "em-andamento" | "finalizada" | "cancelada"


    @IsNotEmpty()
    @IsString()
    canal!: "direto" | "booking" | "airbnb" | "whatsapp";

    @IsNotEmpty()
    @IsString()
    statusPagamento!: "pago" | "parcial" | "pendente";

    @IsNotEmpty()
    @IsNumber()
    valorTotal!: number;

    @IsString()
    observacoes?: string;

    @IsNotEmpty()
    @IsString()
    quartoId!: string;

    @IsNotEmpty()
    @IsString()
    hospedeId!: string;

    @IsString()
    pousadaId!: string;








}