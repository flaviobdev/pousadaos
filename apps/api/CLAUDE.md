# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

This is the NestJS backend of the PousadaOS monorepo (see the root `CLAUDE.md` for monorepo-wide commands, ports, and Docker). It has a real Prisma/MySQL schema (see below) and feature modules for `auth`, `pousadas`, `usuarios`, `quartos`, and `reservas`, all backed by Prisma — not wired to `apps/web` yet.

## Commands

From this directory (or via `npx turbo run <task> --filter=api` from the repo root):

```bash
npm run dev      # nest start --watch
npm run build    # nest build
npm run start    # node dist/main.js (after build)
npm run lint     # eslint --fix
```

No test runner is configured.

Default port is **4000** (`process.env.PORT ?? 4000` in `src/main.ts`) — deliberately not 3001, to avoid colliding with Next's auto-fallback port in `apps/web`.

## Architecture

- Standard Nest module layout: `src/app/app.module.ts` is the root, feature modules live in their own directory (`src/{auth,pousadas,usuarios,quartos,reservas}/{*.module,*.controller,*.service}.ts`, plus `src/prisma/{prisma.module,prisma.service}.ts`). Follow this module-per-feature pattern for new domains rather than adding everything to `AppController`/`AppService`.
- Shared domain types come from the workspace package `@saas-turismo/types` (see `packages/types` at the repo root). Import them as `import type { Reserva } from "@saas-turismo/types"` — keep these imports type-only, since the package has no real runtime logic (just an emitted `.d.ts` plus an effectively-empty `.js`).
- Most feature services don't return Prisma models directly — they map them to the `@saas-turismo/types` shape with a `Record<PrismaEnum, FrontendLiteral>` lookup table (e.g. `STATUS_QUARTO`/`CATEGORIA_QUARTO` in `src/quartos/quartos.service.ts`, `STATUS_RESERVA`/`CANAL_RESERVA`/`STATUS_PAGAMENTO` in `src/reservas/reservas.service.ts`), since Prisma's enums are uppercase Portuguese (`OCUPADO`) and the frontend types use lowercase string literals (`"ocupado"`). Writes go through the mirrored `*_PARA_PRISMA` table in the other direction. When adding a field to one of these models, update both the schema and the relevant lookup tables, or the new value will silently fall through as `undefined`.
- Two near-identical `HttpException` + `@Catch` filter pairs exist: the generic `AppException`/`HttpExceptionFilter` (`src/common/exceptions/`), used by `pousadas`, `usuarios`, `quartos`, `reservas`; and `LoginException`/`LoginExceptionFilter` (`src/auth/exceptions/`), used only by `AuthController`. They're functionally the same — prefer reusing `AppException`/`HttpExceptionFilter` for any new module rather than adding a third pair.

### Auth & authorization

- JWT auth and role checks are both global guards registered as `APP_GUARD` providers in `src/app/app.module.ts` (`JwtAuthGuard` then `RolesGuard`), so every route is protected by default — opt out per-route/controller rather than opting in.
- `@Public()` (`src/common/decorators/public.decorator.ts`) bypasses `JwtAuthGuard` for a handler (the only current use is `AppController#health` and `AuthController#login`).
- `@Roles(UsuarioRole.ADMIN, ...)` (`src/common/decorators/roles.decorator.ts`) is read by `RolesGuard`; with no `@Roles()` at all, any authenticated user passes. It's typically applied at the controller level (e.g. `@Roles(UsuarioRole.ADMIN)` on `PousadasController`/`UsuariosController`) and can be tightened further per-handler (`QuartosController#create` overrides the controller's `ADMIN|RECEPCIONISTA` down to `ADMIN`-only).
- `@CurrentUser()` (`src/common/decorators/current-user.decorator.ts`) pulls the decoded `JwtPayload` (`sub`, `email`, `pousadaId`, `role` — `src/auth/jwt-payload.interface.ts`) off `request.user`, populated by `JwtStrategy` (`src/auth/strategies/jwt.strategy.ts`), which trusts the token's payload verbatim with no DB re-lookup.
- Tenant scoping is **inconsistent** across modules: `usuarios` and `pousadas` derive `pousadaId` from `@CurrentUser()` and filter every query by it; `quartos` and `reservas` instead take `pousadaId` as a field on the request DTO and don't scope `findAll`/`findOne`/`update`/`delete` by it at all. Don't assume the latter two are tenant-safe — when extending them, follow the `usuarios`/`pousadas` pattern (derive `pousadaId` from the JWT, not from client input).

### Validation

- `ValidationPipe` is **not global** (no `app.useGlobalPipes()` in `src/main.ts`). It's applied per-controller via `@UsePipes(new ValidationPipe({ whitelist: true, transform: true }))` — currently only on `PousadasController` and `UsuariosController`. The `class-validator` decorators on `QuartosDto`/`CreateReservaDto` are otherwise inert (no pipe runs them) — add the same `@UsePipes(...)` to a controller if you need its DTOs actually validated.

## Database (Prisma + MySQL)

This project runs **Prisma 7**, which changed enough from earlier Prisma versions that old habits/training data will mislead you. Re-derive from `npx prisma <cmd> --help` or the schema reference rather than assuming v5/v6 behavior. The load-bearing differences:

- Config lives in **`prisma.config.ts`** (project root, not `src/`), not in `package.json`'s `prisma` key. It sets the schema path, the migrations path, the seed command (`migrations.seed`), and `datasource.url` (read from `process.env.DATABASE_URL`, loaded via `import "dotenv/config"` at the top of the file — you need the `dotenv` package installed for that import to resolve).
- `schema.prisma`'s `datasource` block **cannot** have a `url` field anymore (`prisma generate`/`migrate` will hard-error: "no longer supported in schema files"). The connection string only exists in `prisma.config.ts` (for the CLI) and wherever `PrismaService` builds its adapter (for the running app).
- The generator is `provider = "prisma-client"` (not `prisma-client-js`), with **mandatory** `output`. It's configured here as `moduleFormat = "cjs"` and `importFileExtension = ""` — without those two, the generator defaults to ESM output (`import.meta.url`, bare `.ts` extension imports) that the rest of this CommonJS Nest project cannot compile or run. Generated code lands in `src/generated/prisma` (gitignored) and is regenerated by `npm run postinstall`/`prisma generate` — it does **not** ship in git, so a fresh clone must run `npm install` (root) before anything that imports it will resolve.
- There is no embedded query engine talking to the database directly anymore — `PrismaClient` is constructed with an explicit **driver adapter**. For MySQL/MariaDB that's `@prisma/adapter-mariadb`'s `PrismaMariaDb`, which takes the `DATABASE_URL` connection string directly (see `src/prisma/prisma.service.ts`). Both `tsc`'s and Node's module resolution were verified end-to-end with this combination (cjs output + adapter) before committing to it — don't casually change `moduleFormat` back to the default without re-verifying the build compiles and runs.
- `prisma.config.ts` and the whole `prisma/` directory (schema, migrations, `seed.ts`) are deliberately **excluded** from `tsconfig.json`/`tsconfig.build.json` (see their `exclude` arrays, plus `rootDir: "./src"`). They run through the Prisma CLI's own `ts-node` invocation, never through `nest build`. If you add scripts under `prisma/`, leave that exclusion alone — letting `prisma.config.ts` leak into the Nest TS program is what breaks `rootDir` inference and silently moves `dist/main.js` to `dist/src/main.js`.
- The `postinstall: prisma generate` script works for a normal `npm install`, but **not** inside `apps/api/Dockerfile`'s `installer` stage as a bare `npm install` — `turbo prune --docker` copies `out/json/` (manifests only, no `prisma/schema.prisma`) before the real source ever lands, so a plain `postinstall` there fails with "schema not found". The Dockerfile works around this with `npm install --ignore-scripts` for that first layer, then an explicit `npx prisma generate --schema apps/api/prisma/schema.prisma` after the `out/full/` source copy. Don't "simplify" that back to a bare `npm install` without re-testing the Docker build.

### Models

`Pousada` (tenant) 1—N `Usuario` (role `ADMIN`/`RECEPCIONISTA`), `Quarto` (tipo `STANDARD`/`LUXO`/`SUITE_MASTER`, status `LIVRE`/`OCUPADO`/`LIMPEZA`/`MANUTENCAO`, `amenidades` as `Json`), `Hospede` (optional unique `cpf`), and `Reserva` (status `CONFIRMADA`/`HOSPEDADO`/`FINALIZADA`/`CANCELADA`, canal, pagamento — FKs to `Quarto`, `Hospede`, and `Pousada`). Every tenant-scoped model carries `pousadaId` plus an index on it — but not every query filters by it yet, see "Auth & authorization" above. Full definitions in `prisma/schema.prisma`.

### Commands

```bash
npx prisma generate           # regenerate src/generated/prisma after a schema change (also runs on npm install via postinstall)
npx prisma migrate dev --name <change>   # create + apply a migration against DATABASE_URL
npm run seed                  # prisma db seed -> runs prisma/seed.ts (ts-node), idempotent (safe to re-run)
```

`prisma/seed.ts` upserts one `Pousada` ("Pousada Vento do Mar") and its `ADMIN` `Usuario`, then deletes and recreates that pousada's `Quarto`/`Hospede`/`Reserva` rows each run — so re-running it never violates unique constraints.

### Local database

MySQL itself is **not** part of the root `docker-compose.yml` (that only has `web`/`api`) — it's a standalone container, created directly with `docker run` and then given a persistent restart policy:

```bash
docker run -d --name pousadaos-mysql \
  -e MYSQL_ROOT_PASSWORD=pousadaos_root \
  -e MYSQL_DATABASE=pousadaos -e MYSQL_USER=pousadaos -e MYSQL_PASSWORD=pousadaos \
  -p 3307:3306 mysql:8.0
docker update --restart unless-stopped pousadaos-mysql
```

Port **3307** (not 3306) because another project's `mariadb` container already holds 3306 on this machine — check `docker ps` before assuming 3306 is free. `apps/api/.env` (gitignored) points `DATABASE_URL` at `mysql://pousadaos:pousadaos@localhost:3307/pousadaos?allowPublicKeyRetrieval=true`; `apps/api/.env.example` documents the variable with the project's conventional `localhost:3306` shape for anyone with their own MySQL instance. The `pousadaos` MySQL user was granted global privileges (`GRANT ALL ... WITH GRANT OPTION`) so `prisma migrate dev` can create its shadow database — a real per-environment setup should scope this down.

Two non-obvious things that will burn you if you change this setup:

- **`allowPublicKeyRetrieval=true` is required**, not optional, for any connection that doesn't come from `localhost`/`127.0.0.1` (e.g. the `pousadaos-api` container talking to `host.docker.internal:3307`). MySQL 8's default `caching_sha2_password` auth plugin caches its fast-auth handshake per `(user, client host)` pair; a connection from a "new" apparent host (a container's NAT'd IP looks different from a host-side `localhost` connection) has to do the full RSA-key exchange, which the `mariadb` driver refuses unless this flag is set. Without it you get `ER_CANNOT_RETRIEVE_RSA_KEY`. `@prisma/adapter-mariadb`'s `PrismaMariaDb` accepts the connection string as-is (it rewrites `mysql://` → `mariadb://` internally but preserves query params), so just appending `?allowPublicKeyRetrieval=true` to `DATABASE_URL` is enough — no code changes needed.
- **`pousadaos-api`'s `docker-compose.yml` entry reaches this container via `host.docker.internal:3307`**, not a compose service name, since the database isn't part of the compose project. This needs the `extra_hosts: ["host.docker.internal:host-gateway"]` entry already in `docker-compose.yml` to resolve on native Linux Docker engines (Docker Desktop usually provides it for free, but the explicit entry is harmless and makes it portable).

If `pousadaos-mysql` is ever genuinely gone (not just stopped — e.g. `docker ps -a` doesn't list it at all), recreate it with the `docker run` command above, then `npm run seed` from `apps/api` to repopulate sample data.
