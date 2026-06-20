import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { Request } from "express";
import type { JwtPayload } from "../../auth/jwt-payload.interface";

interface RequestComUsuario extends Request {
  user: JwtPayload;
}

export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): JwtPayload => {
  const request = ctx.switchToHttp().getRequest<RequestComUsuario>();
  return request.user;
});
