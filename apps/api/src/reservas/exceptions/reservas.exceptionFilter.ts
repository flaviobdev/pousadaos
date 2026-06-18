import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import { Request, Response } from "express";
import { ReservasException } from "./reservas.exception";

@Catch(ReservasException)
export class ReservasExceptionFilter implements ExceptionFilter {
    catch(exception: ReservasException, host: ArgumentsHost) {
        const ctx = host.switchToHttp()
        const response = ctx.getResponse<Response>()
        const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
        const message = exception instanceof HttpException ? exception.getResponse() : 'Erro no servidor interno';

        return response.status(status)
            .json({
                statusCode: status,
                message: message
            })
    }
}