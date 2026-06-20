import {
    ArgumentsHost,
    Catch,
    ExceptionFilter,
    HttpException,
    HttpStatus,
} from "@nestjs/common";
import { Response } from "express";
import { AppException } from "../app.exception";

@Catch(AppException)
export class HttpExceptionFilter implements ExceptionFilter {
    catch(exception: AppException, host: ArgumentsHost) {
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