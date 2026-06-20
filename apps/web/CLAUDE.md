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

- Route groups: `src/app/(painel)/*` (dashboard, quartos, reservas, usuarios, configuracoes) are wrapped by `src/app/(painel)/layout.tsx`, which renders the shared `AppShell` (sidebar nav + header) from `src/components/layout/`. `src/app/login/` sits outside that group (no shell).
- `src/lib/types.ts` defines this app's own domain types (`Quarto`, `Reserva`, `Usuario`, `Pousada`, etc.). These are **not** the same module as the shared `packages/types` workspace package — they evolved independently and the shapes have already diverged (e.g. local `Reserva.hospede: string` vs. shared `Reserva.hospedeId: string` + separate `Hospede`). Don't assume importing `@saas-turismo/types` here is a drop-in replacement; reconcile shapes deliberately if/when wiring the two together.
- `src/lib/api.ts` is the HTTP client for `apps/api` (base URL from `NEXT_PUBLIC_API_URL`, default `http://localhost:4000`). It exports `apiFetch` (attaches the bearer token, throws `ApiError` with the API's status/message on non-2xx) plus typed wrappers per resource (`quartos`, `reservas`, `usuarios`, `pousadas`). Local domain enums (`CategoriaQuarto`, `StatusQuarto`) are translated to the API's uppercase enum strings via lookup tables (`CATEGORIA_PARA_API`, `STATUS_PARA_API`) before each request.
- `src/lib/auth.ts` calls the API for real login (`POST /api/auth/login`) and keeps the session as a `pousadaos_token` cookie (read by `src/proxy.ts` to gate `(painel)` routes) plus the logged-in `usuario` (`SessionUsuario`, including `role` and `pousadaId`) in `localStorage`. `useSessionUsuario()` reads that `localStorage` value via `useSyncExternalStore` so client components can react to login/logout without an SSR hydration mismatch.
- Role gating (`ADMIN` vs `RECEPCIONISTA`) is enforced **client-side only**, independently in each spot — there is no shared guard component: `nav-items.ts` (`somenteAdmin` flag hides sidebar links), `configuracoes/layout.tsx` and `usuarios/page.tsx` (render a "restricted" message when `usuarioLogado.role !== "ADMIN"`), and `quartos/page.tsx` (`podeGerenciar` hides create/edit/delete affordances). `src/proxy.ts` only checks for token presence, not role — it doesn't block `/usuarios` or `/configuracoes` for non-admins.
- `src/lib/mock-data.ts` is two things layered in one file: (1) generic formatting/date helpers (`formatarMoeda`, `formatarDataCurta`, `formatarTelefone`, `paraISO`, `addDias`, `diasEntre`, `hojeISO`, ...) that real-API-backed pages still import for formatting, and (2) the actual mock `quartos`/`reservas` arrays plus derived getters (`getResumoDashboard`, `getReservaAtualDoQuarto`, `getQuartoPorId`). Only the **dashboard** page still reads the mock arrays for its real data (no dashboard-summary endpoint exists yet). `quartos/page.tsx` itself fetches real quartos from the API, but `QuartoCard` still calls `getReservaAtualDoQuarto` (mock data) to show the "current guest" line — so that detail can silently disconnect from the real quarto being displayed. Don't assume the whole module is mock, and don't assume importing from it implies mock data.
- Next 16 renamed `middleware.ts` to `proxy.ts` (exporting a `proxy` function, not `middleware`) — see `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md`. `src/proxy.ts` at the root of `src/` is the route guard; don't reintroduce a `middleware.ts`, it won't run. Its `matcher` list must be kept in sync manually with new top-level routes (it already covers `usuarios` and `configuracoes`).
- Path alias `@/*` → `src/*` (see `tsconfig.json` and `components.json`).
- UI components under `src/components/ui/` are shadcn-generated (`components.json`: style `base-nova`, baseColor `neutral`, icon library `lucide`). Prefer `npx shadcn add <component>` semantics over hand-rolling primitives that already exist there.
- `next.config.ts` sets `output: "standalone"` — required for the Docker build (`Dockerfile` in this directory, built from the repo root), which copies `.next/standalone` + `.next/static` + `public`.
