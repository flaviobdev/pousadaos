# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@../../AGENTS.md

This is the Next.js frontend of the PousadaOS monorepo (see the root `CLAUDE.md` for monorepo-wide commands, ports, and Docker).

## Next.js version warning

This app runs a pre-release/non-standard Next.js version (16.2.9 currently) — see `AGENTS.md` above. APIs and conventions may differ from training data. Before writing Next.js code, check `node_modules/next/dist/docs/` for the actual behavior rather than assuming.

## Commands

From this directory (or via `npx turbo run <task> --filter=web` from the repo root):

```bash
npm run dev      # next dev
npm run build    # next build
npm run start    # next start (after build)
npm run lint     # eslint
```

No test runner is configured.

## Architecture

- Route groups: `src/app/(painel)/*` (dashboard, quartos, reservas) are wrapped by `src/app/(painel)/layout.tsx`, which renders the shared `AppShell` (sidebar nav + header) from `src/components/layout/`. `src/app/login/` sits outside that group (no shell).
- `src/lib/types.ts` defines this app's own domain types (`Quarto`, `Reserva`, etc.). These are **not** the same module as the shared `packages/types` workspace package — they evolved independently and the shapes have already diverged (e.g. local `Reserva.hospede: string` vs. shared `Reserva.hospedeId: string` + separate `Hospede`). Don't assume importing `@saas-turismo/types` here is a drop-in replacement; reconcile shapes deliberately if/when wiring the two together.
- `src/lib/api.ts` is the HTTP client for `apps/api` (base URL from `NEXT_PUBLIC_API_URL`, default `http://localhost:4000`). `src/lib/auth.ts` calls it for real login (`POST /api/auth/login`) and keeps the session as a `pousadaos_token` cookie (read by `src/proxy.ts` to gate the `(painel)` routes) plus the logged-in `usuario` in `localStorage`. The reservas calendar (`/reservas`) and "nova reserva" form are wired to the real `reservas`/`quartos` endpoints.
- `src/lib/mock-data.ts` still backs the **dashboard** and **quartos** pages — `apps/api` has no dashboard-summary or quarto-status-management endpoints yet, so those stay on mock data until that exists. Don't assume the whole app is mocked just because this file exists.
- Next 16 renamed `middleware.ts` to `proxy.ts` (exporting a `proxy` function, not `middleware`) — see `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md`. `src/proxy.ts` at the root of `src/` is the route guard; don't reintroduce a `middleware.ts`, it won't run.
- Path alias `@/*` → `src/*` (see `tsconfig.json` and `components.json`).
- UI components under `src/components/ui/` are shadcn-generated (`components.json`: style `base-nova`, baseColor `neutral`, icon library `lucide`). Prefer `npx shadcn add <component>` semantics over hand-rolling primitives that already exist there.
- `next.config.ts` sets `output: "standalone"` — required for the Docker build (`Dockerfile` in this directory, built from the repo root), which copies `.next/standalone` + `.next/static` + `public`.
