import { HttpException } from "@nestjs/common";

export class LoginException extends HttpException {
    constructor(message: string, statusCode: number) {
        super(message, statusCode);
    }
}