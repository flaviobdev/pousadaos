# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

`apps/web` and `apps/api` each have their own `CLAUDE.md` with app-specific commands and architecture — read this one for the monorepo-wide picture.

## Project

PousadaOS — a management panel for small Brazilian inns ("pousadas"): rooms, reservations, guests. UI copy and domain types are in Portuguese (pt-BR).

This is an npm-workspaces monorepo orchestrated by Turborepo:

- `apps/web` — Next.js 16 (App Router, React 19) frontend. The only app with real functionality today.
- `apps/api` — NestJS backend, currently a skeleton (`health` + an empty in-memory `reservas` module). Not yet wired to the frontend.
- `packages/types` — `@saas-turismo/types`, shared domain interfaces (`Reserva`, `Quarto`, `Hospede`, `StatusQuarto`, `CanalReserva`, etc.) compiled to `dist/` and consumed via workspace link.

## Commands

Run everything from the repo root unless noted. `turbo` fans tasks out to whichever workspaces define them, in dependency order (`packages/types` builds before `apps/*`).

```bash
npm install        # installs and links all workspaces
npm run dev         # turbo run dev — web (Next) + api (Nest --watch) + types (tsc --watch), in parallel
npm run build       # turbo run build — types, then web and api
npm run lint         # turbo run lint
```

Per-app, when you only need one (run from the app dir, or use `--filter`):

```bash
npx turbo run dev --filter=web      # apps/web only
npx turbo run dev --filter=api      # apps/api only
npx turbo run build --filter=@saas-turismo/types
```

There is no test runner configured in any workspace (no Jest/Vitest). Don't assume `npm test` exists.

### Ports

- `web`: `next dev` default (3000, auto-increments if busy).
- `api`: defaults to **4000** (`process.env.PORT ?? 4000` in `apps/api/src/main.ts`) — deliberately not 3001, to avoid colliding with Next's auto-fallback port.

### Docker

Each app has its own `Dockerfile` but both must be built **from the repo root** (they use `turbo prune --docker` to build a minimal subset of the monorepo):

```bash
docker build -f apps/web/Dockerfile -t pousadaos-web .
docker build -f apps/api/Dockerfile -t pousadaos-api .
```

For local "always running" containers there's also a root `docker-compose.yml` covering `web` and `api` (not the database — see `apps/api/CLAUDE.md`):

```bash
docker compose up -d --build   # (re)build both images and (re)create the containers — run after any code change
docker compose up -d           # just (re)start with whatever images already exist
```

Both services have `restart: unless-stopped`, so once started they come back on their own whenever the Docker daemon restarts — you do **not** need to re-run `docker compose up` after every reboot, only after you actually change code and want the containers to pick it up.

## Architecture notes

### packages/types

- Pure type/interface package — no runtime logic. `tsc` still emits to `dist/` (mostly empty `.js`, real `.d.ts`) because both `web` (bundler resolution) and `api` (Node resolution via Nest) need `dist/index.js` to exist for the workspace `main` field to resolve, even though everything erases at compile time.
- When adding a new shared type, add it here rather than duplicating it into `apps/web/src/lib/types.ts` or inline in a Nest service — but see the divergence note above before assuming the existing frontend types should be migrated wholesale.
