import { HttpStatus, Injectable } from "@nestjs/common";
import bcrypt from "bcryptjs";
import { PrismaService } from "../prisma/prisma.service";
import { AppException } from "../common/exceptions/app.exception";
import type { PaginatedResult } from "../common/interfaces/paginated-result.interface";
import { gerarSenhaTemporaria, SALT_ROUNDS } from "../common/utils/senha-temporaria";
import { UsuarioRole, type Pousada, type Usuario } from "../generated/prisma/client";
import { CreatePousadaAdminDto } from "./dto/create-pousada-admin.dto";
import { UpdatePousadaAdminDto } from "./dto/update-pousada-admin.dto";
import { UpdatePousadaStatusDto } from "./dto/update-pousada-status.dto";
import { PousadasAdminQueryDto } from "./dto/pousadas-admin-query.dto";

const DIAS_RESUMO_RESERVAS = 30;
const HISTORICO_LIMITE = 20;

type UsuarioSemSenha = Omit<Usuario, "senhaHash">;

function semSenha(usuario: Usuario): UsuarioSemSenha {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { senhaHash, ...resto } = usuario;
  return resto;
}

function gerarSlugBase(nome: string): string {
  return nome
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-+|-+$)/g, "");
}

@Injectable()
export class PousadasAdminService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: PousadasAdminQueryDto): Promise<PaginatedResult<Pousada & { totalQuartos: number; reservasUltimoMes: number }>> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - DIAS_RESUMO_RESERVAS);

    const where = query.busca ? { nome: { contains: query.busca } } : {};

    const [pousadas, total] = await Promise.all([
      this.prisma.pousada.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: {
              quartos: true,
              reservas: { where: { createdAt: { gte: cutoff } } },
            },
          },
        },
      }),
      this.prisma.pousada.count({ where }),
    ]);

    return {
      data: pousadas.map(({ _count, ...pousada }) => ({
        ...pousada,
        totalQuartos: _count.quartos,
        reservasUltimoMes: _count.reservas,
      })),
      total,
      limit: pageSize,
      offset: (page - 1) * pageSize,
    };
  }

  async findById(id: string) {
    const pousada = await this.buscarOuFalhar(id);

    const [usuarios, totalQuartos, totalReservas, totalHospedes, historico] = await Promise.all([
      this.prisma.usuario.findMany({ where: { pousadaId: id }, orderBy: { createdAt: "asc" } }),
      this.prisma.quarto.count({ where: { pousadaId: id } }),
      this.prisma.reserva.count({ where: { pousadaId: id } }),
      this.prisma.hospede.count({ where: { pousadaId: id } }),
      this.prisma.logAuditoria.findMany({
        where: { pousadaId: id, entidade: "Pousada" },
        orderBy: { createdAt: "desc" },
        take: HISTORICO_LIMITE,
      }),
    ]);

    return {
      ...pousada,
      usuarios: usuarios.map(semSenha),
      totalQuartos,
      totalReservas,
      totalHospedes,
      historico,
    };
  }

  async create(
    dto: CreatePousadaAdminDto,
  ): Promise<{ pousada: Pousada; admin: UsuarioSemSenha; senhaTemporaria: string }> {
    const senhaTemporaria = gerarSenhaTemporaria();
    const senhaHash = await bcrypt.hash(senhaTemporaria, SALT_ROUNDS);
    const slug = await this.gerarSlugUnico(dto.nome);

    const { pousada, admin } = await this.prisma.$transaction(async (tx) => {
      const pousada = await tx.pousada.create({
        data: {
          nome: dto.nome,
          slug,
          email: dto.email,
          telefone: dto.telefone,
          cidade: dto.cidade,
          estado: dto.estado,
          cep: "",
          endereco: "",
          chavePix: dto.chavePix,
          cicloCobranca: dto.cicloCobranca,
        },
      });

      const admin = await tx.usuario.create({
        data: {
          nome: dto.adminNome,
          email: dto.adminEmail,
          senhaHash,
          role: UsuarioRole.ADMIN,
          pousadaId: pousada.id,
        },
      });

      return { pousada, admin };
    });

    return { pousada, admin: semSenha(admin), senhaTemporaria };
  }

  async update(id: string, dto: UpdatePousadaAdminDto): Promise<Pousada> {
    await this.buscarOuFalhar(id);
    return this.prisma.pousada.update({ where: { id }, data: dto });
  }

  async updateStatus(id: string, dto: UpdatePousadaStatusDto): Promise<Pousada> {
    await this.buscarOuFalhar(id);
    return this.prisma.pousada.update({ where: { id }, data: { status: dto.status } });
  }

  async delete(id: string): Promise<void> {
    await this.buscarOuFalhar(id);

    // Exclusão definitiva: precisa apagar tudo que referencia a pousada antes dela mesma
    // (nenhuma dessas relações tem onDelete: Cascade no schema) — mesma ordem do reset em seed.ts.
    await this.prisma.$transaction([
      this.prisma.reserva.deleteMany({ where: { pousadaId: id } }),
      this.prisma.bloqueioExterno.deleteMany({ where: { pousadaId: id } }),
      this.prisma.pagamentos.deleteMany({ where: { pousadaId: id } }),
      this.prisma.hospede.deleteMany({ where: { pousadaId: id } }),
      this.prisma.quarto.deleteMany({ where: { pousadaId: id } }),
      this.prisma.logAuditoria.deleteMany({ where: { pousadaId: id } }),
      this.prisma.usuario.deleteMany({ where: { pousadaId: id } }),
      this.prisma.pousada.delete({ where: { id } }),
    ]);
  }

  private async buscarOuFalhar(id: string): Promise<Pousada> {
    const pousada = await this.prisma.pousada.findUnique({ where: { id } });
    if (!pousada) {
      throw new AppException("Pousada não encontrada", HttpStatus.NOT_FOUND);
    }
    return pousada;
  }

  private async gerarSlugUnico(nome: string): Promise<string> {
    const base = gerarSlugBase(nome) || "pousada";
    const existentes = await this.prisma.pousada.findMany({
      where: { slug: { startsWith: base } },
      select: { slug: true },
    });
    if (!existentes.some((p) => p.slug === base)) {
      return base;
    }
    let sufixo = 2;
    while (existentes.some((p) => p.slug === `${base}-${sufixo}`)) {
      sufixo += 1;
    }
    return `${base}-${sufixo}`;
  }
}
