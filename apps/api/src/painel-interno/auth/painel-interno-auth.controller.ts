import { Body, Controller, Post, UseFilters, UseGuards } from "@nestjs/common";
import { ThrottlerGuard } from "@nestjs/throttler";
import { AuthService } from "../../auth/auth.service";
import { PainelInternoLoginDto } from "../dto/painel-interno-login.dto";
import { LoginExceptionFilter } from "../../auth/exceptions/login.exceptionFilter";
import { Public } from "../../common/decorators/public.decorator";

@Controller("api/painel-interno/auth")
@UseFilters(LoginExceptionFilter)
export class PainelInternoAuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post("login")
  async login(@Body() loginDto: PainelInternoLoginDto) {
    return this.authService.loginSuperAdmin(loginDto.email, loginDto.senha);
  }
}
