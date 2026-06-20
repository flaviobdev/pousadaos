import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import { Request, Response } from "express";
import { LoginException } from "./login.exception";

@Catch(LoginException)
export class LoginExceptionFilter implements ExceptionFilter {
    catch(exception: LoginException, host: ArgumentsHost) {
        const ctx = host.switchToHttp()
        const response = ctx.getResponse<Response>()
        const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
        const message = exception instanceof HttpException ? exception.getResponse() : 'Erro no servidor interno';

        response.status(status)
            .json({
                statusCode: status,
                message: message
            })
    }
}