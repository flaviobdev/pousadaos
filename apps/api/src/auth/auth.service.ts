import { HttpStatus, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import bcrypt from "bcryptjs";
import { PrismaService } from "../prisma/prisma.service";
import { JwtPayload } from "./jwt-payload.interface";
import { LoginException } from "./exceptions/login.exception";
import { PousadaStatus } from "../generated/prisma/client";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(email: string, senha: string) {
    const usuario = await this.prisma.usuario.findFirst({ where: { email } });
    if (!usuario || !usuario.ativo) {
      throw new LoginException("Credenciais inválidas", HttpStatus.UNAUTHORIZED);
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senhaHash);
    if (!senhaValida) {
      throw new LoginException("Credenciais inválidas", HttpStatus.UNAUTHORIZED);
    }

    const checkPaymentStatus = await this.prisma.pousada.findUnique({
      where: { id: usuario.pousadaId, status: PousadaStatus.ATIVA },
    });

    if (!checkPaymentStatus) {
      throw new LoginException(
        "A pousada não está ativa. Por favor, entre em contato com o suporte.",
        HttpStatus.FORBIDDEN,
      );
    }

    const { senhaHash, ...usuarioSemSenha } = usuario;
    return usuarioSemSenha;
  }

  async login(email: string, senha: string) {
    const usuario = await this.validateUser(email, senha);

    const payload: JwtPayload = {
      sub: usuario.id,
      email: usuario.email,
      pousadaId: usuario.pousadaId,
      role: usuario.role,
    };

    return {
      accessToken: this.jwtService.sign(payload),
      usuario,
    };
  }
}
