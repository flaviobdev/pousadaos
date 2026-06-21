import { HttpStatus, Injectable } from "@nestjs/common";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { PrismaService } from "../prisma/prisma.service";
import { AppException } from "../common/exceptions/app.exception";
import { UsuarioRole } from "../generated/prisma/enums";
import type { Usuario } from "../generated/prisma/client";
import { PaginationDto } from "../common/dto/pagination.dto";
import type { PaginatedResult } from "../common/interfaces/paginated-result.interface";
import { CreateUsuarioDto } from "./dto/create-usuario.dto";
import { UpdateUsuarioDto } from "./dto/update-usuario.dto";
import { ResetSenhaDto } from "./dto/reset-senha.dto";

export type UsuarioSemSenha = Omit<Usuario, "senhaHash">;

function semSenha(usuario: Usuario): UsuarioSemSenha {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { senhaHash, ...resto } = usuario;
  return resto;
}

function gerarSenhaTemporaria(): string {
  return randomBytes(9)
    .toString("base64")
    .replace(/[+/=]/g, "")
    .slice(0, 10);
}

const SALT_ROUNDS = 10;

@Injectable()
export class UsuariosService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    pousadaId: string,
    paginationDto: PaginationDto,
  ): Promise<PaginatedResult<UsuarioSemSenha>> {
    const { limit = 10, offset = 0 } = paginationDto;
    const where = { pousadaId };
    const [usuarios, total] = await Promise.all([
      this.prisma.usuario.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { createdAt: "asc" },
      }),
      this.prisma.usuario.count({ where }),
    ]);
    return { data: usuarios.map(semSenha), total, limit, offset };
  }

  async findById(pousadaId: string, id: string): Promise<UsuarioSemSenha> {
    const usuario = await this.buscarOuFalhar(pousadaId, id);
    return semSenha(usuario);
  }

  async create(
    pousadaId: string,
    dto: CreateUsuarioDto,
  ): Promise<UsuarioSemSenha & { senhaTemporaria: string }> {
    await this.garantirEmailDisponivel(pousadaId, dto.email);

    const senhaTemporaria = gerarSenhaTemporaria();
    const senhaHash = await bcrypt.hash(senhaTemporaria, SALT_ROUNDS);

    const usuario = await this.prisma.usuario.create({
      data: {
        nome: dto.nome,
        email: dto.email,
        role: dto.role,
        senhaHash,
        pousadaId,
      },
    });

    return { ...semSenha(usuario), senhaTemporaria };
  }

  async update(pousadaId: string, id: string, dto: UpdateUsuarioDto): Promise<UsuarioSemSenha> {
    const usuarioExistente = await this.buscarOuFalhar(pousadaId, id);

    if (dto.email && dto.email !== usuarioExistente.email) {
      await this.garantirEmailDisponivel(pousadaId, dto.email);
    }

    const usuario = await this.prisma.usuario.update({
      where: { id },
      data: {
        nome: dto.nome ?? usuarioExistente.nome,
        email: dto.email ?? usuarioExistente.email,
        role: dto.role ?? usuarioExistente.role,
      },
    });

    return semSenha(usuario);
  }

  async desativar(pousadaId: string, id: string, usuarioLogadoId: string): Promise<UsuarioSemSenha> {
    const usuario = await this.buscarOuFalhar(pousadaId, id);

    if (usuario.id === usuarioLogadoId) {
      throw new AppException("Você não pode desativar sua própria conta.", HttpStatus.BAD_REQUEST);
    }

    if (usuario.role === UsuarioRole.ADMIN) {
      const adminsAtivos = await this.prisma.usuario.count({
        where: { pousadaId, role: UsuarioRole.ADMIN, ativo: true },
      });
      if (adminsAtivos <= 1) {
        throw new AppException(
          "Não é possível desativar o último administrador ativo da pousada.",
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    const atualizado = await this.prisma.usuario.update({
      where: { id },
      data: { ativo: false },
    });
    return semSenha(atualizado);
  }

  async reativar(pousadaId: string, id: string): Promise<UsuarioSemSenha> {
    await this.buscarOuFalhar(pousadaId, id);
    const atualizado = await this.prisma.usuario.update({
      where: { id },
      data: { ativo: true },
    });
    return semSenha(atualizado);
  }

  async resetSenha(pousadaId: string, id: string, dto: ResetSenhaDto): Promise<UsuarioSemSenha> {
    await this.buscarOuFalhar(pousadaId, id);
    const senhaHash = await bcrypt.hash(dto.novaSenha, SALT_ROUNDS);
    const atualizado = await this.prisma.usuario.update({
      where: { id },
      data: { senhaHash },
    });
    return semSenha(atualizado);
  }

  private async buscarOuFalhar(pousadaId: string, id: string): Promise<Usuario> {
    const usuario = await this.prisma.usuario.findFirst({ where: { id, pousadaId } });
    if (!usuario) {
      throw new AppException("Usuário não encontrado", HttpStatus.NOT_FOUND);
    }
    return usuario;
  }

  private async garantirEmailDisponivel(pousadaId: string, email: string): Promise<void> {
    const existente = await this.prisma.usuario.findFirst({ where: { pousadaId, email } });
    if (existente) {
      throw new AppException("Esse email já está em uso nesta pousada.", HttpStatus.CONFLICT);
    }
  }
}
