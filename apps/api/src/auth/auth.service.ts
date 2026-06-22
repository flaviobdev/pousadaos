import { HttpStatus, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import bcrypt from "bcryptjs";
import { PrismaService } from "../prisma/prisma.service";
import { JwtPayload } from "./jwt-payload.interface";
import { LoginException } from "./exceptions/login.exception";
import { PousadaStatus, UsuarioRole } from "../generated/prisma/client";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(email: string, senha: string) {
    const usuario = await this.prisma.usuario.findFirst({ where: { email } });
    // SUPER_ADMIN não loga por aqui — só pelo painel interno (loginSuperAdmin).
    if (!usuario || !usuario.ativo || usuario.role === UsuarioRole.SUPER_ADMIN) {
      throw new LoginException("Credenciais inválidas", HttpStatus.UNAUTHORIZED);
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senhaHash);
    if (!senhaValida) {
      throw new LoginException("Credenciais inválidas", HttpStatus.UNAUTHORIZED);
    }

    const pousada = await this.prisma.pousada.findUnique({ where: { id: usuario.pousadaId as string } });

    if (!pousada || pousada.status !== PousadaStatus.ATIVA) {
      const mensagem =
        pousada?.status === PousadaStatus.CANCELADA
          ? "Esta conta foi cancelada. Entre em contato com o suporte."
          : "Esta conta está temporariamente suspensa. Entre em contato com o suporte.";
      throw new LoginException(mensagem, HttpStatus.FORBIDDEN);
    }

    const { senhaHash, ...usuarioSemSenha } = usuario;
    return usuarioSemSenha;
  }

  async login(email: string, senha: string) {
    const usuario = await this.validateUser(email, senha);

    const payload: JwtPayload = {
      sub: usuario.id,
      email: usuario.email,
      pousadaId: usuario.pousadaId as string,
      role: usuario.role,
    };

    return {
      accessToken: this.jwtService.sign(payload),
      usuario,
    };
  }

  async loginSuperAdmin(email: string, senha: string) {
    const usuario = await this.prisma.usuario.findFirst({ where: { email } });
    if (!usuario || !usuario.ativo || usuario.role !== UsuarioRole.SUPER_ADMIN) {
      throw new LoginException("Credenciais inválidas", HttpStatus.UNAUTHORIZED);
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senhaHash);
    if (!senhaValida) {
      throw new LoginException("Credenciais inválidas", HttpStatus.UNAUTHORIZED);
    }

    const payload: JwtPayload = {
      sub: usuario.id,
      email: usuario.email,
      pousadaId: "",
      role: usuario.role,
    };

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { senhaHash, ...usuarioSemSenha } = usuario;

    return {
      accessToken: this.jwtService.sign(payload),
      usuario: usuarioSemSenha,
    };
  }
}
