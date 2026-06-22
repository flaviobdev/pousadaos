// Seed aditivo e idempotente do primeiro usuário SUPER_ADMIN (operação da plataforma, não uma
// pousada cliente). Ao contrário de seed.ts, este script NUNCA apaga dados — só faz upsert por
// email. Não existe fluxo de auto-cadastro para essa role: é assim, manualmente, que o primeiro
// (e os próximos) super admin é criado.
//
// Uso: SUPER_ADMIN_EMAIL=... SUPER_ADMIN_SENHA_INICIAL=... npm run seed:super-admin
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient, UsuarioRole } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaMariaDb(process.env.DATABASE_URL ?? ""),
});

async function main() {
  const email = process.env.SUPER_ADMIN_EMAIL;
  const senha = process.env.SUPER_ADMIN_SENHA_INICIAL;

  if (!email || !senha) {
    throw new Error(
      "Defina SUPER_ADMIN_EMAIL e SUPER_ADMIN_SENHA_INICIAL no ambiente antes de rodar esse seed.",
    );
  }

  // @@unique([pousadaId, email]) não impede dois SUPER_ADMIN com o mesmo email (ambos com
  // pousadaId NULL, e MySQL trata NULL como distinto em índice único) — então a unicidade entre
  // super admins é garantida aqui, na aplicação, não no banco.
  const existente = await prisma.usuario.findFirst({
    where: { email, role: UsuarioRole.SUPER_ADMIN },
  });

  const senhaHash = await bcrypt.hash(senha, 10);

  if (existente) {
    await prisma.usuario.update({
      where: { id: existente.id },
      data: { senhaHash, ativo: true },
    });
    console.log(`Usuário SUPER_ADMIN existente atualizado: ${email}`);
    return;
  }

  await prisma.usuario.create({
    data: {
      nome: "Super Admin",
      email,
      senhaHash,
      role: UsuarioRole.SUPER_ADMIN,
      ativo: true,
      pousadaId: null,
    },
  });
  console.log(`Usuário SUPER_ADMIN criado: ${email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
