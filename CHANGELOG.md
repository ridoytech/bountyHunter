# Changelog — Bounty Hunter (Forex Mastery OS)

All notable changes to this project are documented here.

## [0.1.0] - 2026-12-20 (Phase 0 — Foundation)

### Added
- Monorepo setup with pnpm workspaces and Turborepo (`apps/web`, `apps/api`, `packages/shared`, `packages/db`, `packages/config`).
- `packages/shared`: Pure Forex calculators (pip, margin, position size, breakeven win rate, expectancy, drawdown recovery), Zod schemas, and Bangla/English i18n dictionary.
- Unit tests covering all `AGENTS.md` §3 domain acceptance tests.
- `packages/db`: Drizzle schema covering profiles, roadmap weeks/days, day progress, checkpoints, journal, checklists, daily logs, loss protocol, simulations, strategy versions, OOS tests, go-live items, notes, attachments, notifications, news, AI reports + SQL migration with RLS policies (`user_id = auth.uid()`).
- 140-day, 20-week, 7-phase Forex roadmap seed data (`packages/db/seed/roadmap.json`) and idempotent seed script.
- `apps/api`: NestJS API with CORS, Zod validation pipe, Supabase JWKS JWT verification guard, RFC 7807-style error filter, `/health`, and `/profile` endpoints.
- `apps/web`: Next.js App Router web app with Apple-inspired dark-theme-default design system (`UI_GUIDE.md`), Bounty Hunter logo, Supabase Auth login (magic link + password), empty Today screen, and Profile/Risk settings page.
- `render.yaml` Blueprint for Render API deployment.
