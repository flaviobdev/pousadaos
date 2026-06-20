import { Body, Controller, Post, UseFilters } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
import { LoginExceptionFilter } from "./exceptions/login.exceptionFilter";
import { Public } from "../common/decorators/public.decorator";

@Controller("api/auth")
@UseFilters(LoginExceptionFilter)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post("login")
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto.email, loginDto.senha);
  }
}
