import { HttpException } from "@nestjs/common";


export class ReservasException extends HttpException {
  constructor(message: string, statusCode: number) {
    super(message, statusCode);
    this.name = "ReservasException";
  }
}