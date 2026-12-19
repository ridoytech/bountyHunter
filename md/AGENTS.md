# AGENTS.md — Forex Mastery OS

Read this file first, every session. It is the single source of truth for how to work in this repo.
Product scope lives in `PRD.md`. Visual rules live in `UI_GUIDE.md`. If they conflict with this file, this file wins on engineering, `UI_GUIDE.md` wins on visuals, `PRD.md` wins on scope.

## 1. What we are building

A personal (single-user, multi-user-ready) learning operating system for a 140-day Forex roadmap.
It tracks the roadmap, stores the trading journal, calculates risk math, shows backtest stats, scores rule-following, and later adds notifications, news alerts, market data and AI analysis.

Trades are practiced on other platforms (TradingView, MT5). This system only records, calculates, analyzes and teaches.

### Hard product guardrails (never violate)

- **No trade signals, no buy/sell advice, no "this setup will win" output.** The system calculates, records and analyzes only.
- **No auto-trading, no broker order execution, no bot that places trades.**
- Every screen that shows performance numbers must make clear that results are from demo/backtest data and are not advice.
- Secrets (API keys, Telegram token, Anthropic key, service-role key) never reach the browser. Server only.

## 2. Tech stack

Use the **latest stable** version of each at install time. Check the official docs before using an API you are not sure about; do not code from memory for fast-moving libraries.

| Layer | Choice | Notes |
|---|---|---|
| Monorepo | pnpm workspaces + Turborepo | one repo, shared types |
| Web | Next.js (App Router) + React + TypeScript | deployed on **Vercel** |
| Styling | Tailwind CSS (v4) + CSS variables for tokens | see `UI_GUIDE.md` |
| UI primitives | Radix UI (via shadcn/ui, heavily restyled) | do not ship default shadcn look |
| Motion | Motion (framer-motion successor) | spring physics, subtle |
| Client data | TanStack Query | server state only |
| Client state | Zustand (only if truly needed) | prefer URL + server state |
| Forms | React Hook Form + Zod | schemas shared from `packages/shared` |
| Charts | Recharts or visx | equity curve, drawdown, heatmaps |
| API | **NestJS** (latest) + TypeScript | deployed on **Render** |
| DB | **Supabase** Postgres | RLS on every table |
| Auth | Supabase Auth | web signs in; API verifies the JWT |
| ORM / migrations | Drizzle ORM + drizzle-kit | SQL migrations committed to git |
| Storage | Supabase Storage | chart screenshots, private buckets |
| Validation | Zod everywhere (shared) | NestJS uses a Zod pipe |
| Jobs / cron | Render Cron Jobs (or Supabase pg_cron) | reminders, news alerts |
| Notifications | Telegram Bot API (webhook to NestJS) | phase 5 |
| AI | Anthropic API (Claude) from NestJS only | phase 8 |
| Testing | Vitest (unit), Playwright (e2e), Supertest (API) | |
| Lint/format | ESLint (flat config) + Prettier | CI must pass |
| Package manager | pnpm | never npm/yarn |

### Repo layout

```
/
├─ apps/
│  ├─ web/            # Next.js
│  └─ api/            # NestJS
├─ packages/
│  ├─ shared/         # zod schemas, types, constants, PURE calculators
│  ├─ db/             # drizzle schema + migrations + seed
│  └─ config/         # tsconfig, eslint presets
├─ AGENTS.md  PRD.md  UI_GUIDE.md
└─ turbo.json  pnpm-workspace.yaml
```

### Architecture rules

1. **Business math lives in `packages/shared` as pure functions** (position size, margin, RR, breakeven win rate, expectancy, drawdown, streaks). No I/O. Fully unit-tested. Web and API import the same code.
2. Web talks to the API for anything privileged. Simple reads/writes of the user's own rows may go through Supabase client with RLS, but pick one path per feature and document it in the PR.
3. NestJS modules are feature-based: `tracker`, `journal`, `calculator`, `backtest`, `sessions`, `notes`, `notifications`, `calendar`, `market`, `ai`. Controller → service → repository. No business logic in controllers.
4. Every API input is validated with a shared Zod schema. Every response type comes from `packages/shared`.
5. API verifies the Supabase JWT (use the project's JWKS), reads `sub` as `user_id`, and **never trusts a user id from the request body**.
6. All tables have `user_id uuid not null`, `created_at`, `updated_at`, and RLS policies `user_id = auth.uid()`. The service-role key is used only in the API and only when RLS bypass is justified in a comment.
7. Money and R-values: store `numeric`, compute with a decimal-safe approach for display rounding. Never use float for stored prices; pips are derived, not stored.
8. **Time**: store all timestamps as UTC (`timestamptz`). Display in `Asia/Dhaka` by default. Session clock must use IANA zones (`Europe/London`, `America/New_York`, `Asia/Tokyo`, `Australia/Sydney`) via `Intl` / Temporal-style APIs so DST is automatic. Never hard-code UTC offsets.
9. Roadmap content (140 days, weeks, checkpoints) is **seed data in the DB**, loaded from a versioned JSON in `packages/db/seed`. Do not hard-code roadmap text in components.

## 3. Domain facts you must get right

These come from the user's roadmap and are the acceptance tests for the calculator. Put them in unit tests.

- Pip = 0.0001 (0.01 for JPY pairs). Standard lot = 100,000 units, about $10 per pip on USD-quoted pairs.
- Margin = position value ÷ leverage. Test: 0.5 lot EURUSD @ 1.20, leverage 1:200 → **$300**. Test: 0.2 lot @ 1.10, 1:100 → **$220**.
- Position size: lot = risk amount ÷ (SL pips × pip value per lot). Test: balance $1,000, risk 1% = $10, SL 20 pips → **0.05 lot**.
- Breakeven win rate = 1 ÷ (1 + RR). RR 1:1 → 50%, 1:2 → 33.3%, 1:3 → 25%.
- Expectancy (R) = win% × avg win − loss% × avg loss. Test: 40% win, RR 1:2 → **+0.2R**.
- Recovery needed after drawdown d: d ÷ (1 − d). 10% → 11.1%, 20% → 25%, 50% → 100%.
- Default risk rules: 1% per trade (max 2%), daily loss limit 2–3%, weekly 5–6%, RR ≥ 1:2.
- **Week lock rule**: week N+1 stays locked until week N's checkpoint is marked passed. Admin override exists but is logged ("skipped checkpoint").
- **Day 1 is configurable** (`start_date` in profile). Default for this user: **20 Dec 2026**.
- Rule-following score target: **90%+**.

## 4. Coding standards

- TypeScript `strict: true`, no `any` (use `unknown` + narrowing), no non-null `!` without a comment.
- Prefer small files and named exports. Server Components by default in Next.js; add `"use client"` only when needed.
- No default exports except where Next.js requires them.
- Errors: API returns RFC 7807-style problem JSON. UI shows a plain-language message with the fix, never a stack trace.
- Accessibility is a requirement: keyboard focus visible, labels on inputs, contrast AA, `prefers-reduced-motion` respected.
- i18n: UI copy is **Bangla-first with English technical terms** (pip, lot, SL, TP, BOS stay English). Keep strings in a dictionary (`bn`, `en`) from day one; no hard-coded literals in JSX.
- Numbers: show Bangla digits only if the user toggles it; default to Latin digits for calculators.
- Commits: Conventional Commits. One feature per PR. Every PR updates the relevant doc if behavior changes.

## 5. Environments, secrets, deploy

- **Vercel** hosts `apps/web`. **Render** hosts `apps/api` (Web Service) and cron jobs. **Supabase** hosts DB/Auth/Storage.
- Env files: `.env.example` is committed with every key name and no values. Real values only in Vercel / Render / Supabase dashboards.
- Browser-safe vars only: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_API_URL`.
- Server-only vars: `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, `ANTHROPIC_API_KEY`, `TELEGRAM_BOT_TOKEN`, `MARKET_DATA_API_KEY`, `CALENDAR_API_KEY`.
- CORS: API allows only the production web origin and localhost in dev.
- Render free instances can sleep; show a friendly "waking up" state in the UI and keep cron/webhook endpoints idempotent. Decide on a paid always-on instance before phase 5 (notifications).
- Migrations run in CI/deploy, never by hand on production. Never edit an applied migration; add a new one.
- Rate-limit all public API routes. Telegram webhook verifies the secret token header.

## 6. How to work (agent workflow)

1. Read `PRD.md` and find the current phase. **Build one phase at a time**, in order. Do not start a later phase early.
2. Before coding a feature: write a 5-line plan (files to touch, schema change, tests). Then build.
3. Write the calculator/domain tests **first** for anything in section 3.
4. After each feature: run `pnpm lint && pnpm typecheck && pnpm test`. Fix before moving on.
5. Verify UI against `UI_GUIDE.md` (mobile first at 390px, then desktop). Screenshot-check if tools allow.
6. Never invent roadmap content. If a roadmap detail is missing, ask the user.
7. If an external data source (economic calendar, price API) may be paid or rate-limited, **verify free-tier limits from official docs first** and report before building on it. Provide a manual-entry fallback.
8. Keep a running `CHANGELOG.md`. Keep `docs/decisions/` for short ADRs when you choose between options.

## 7. Definition of done (per feature)

- Works on a 390px phone and a desktop browser.
- Typed end to end, validated input, RLS-protected data.
- Unit tests for logic, one e2e path for the main flow.
- Loading, empty and error states exist and are written in plain language.
- No secret in the client bundle (check the build output).
- Docs/`CHANGELOG.md` updated.

## 8. Out of scope (do not build unless the user changes this file)

Auto-trading bots, order routing, signal feeds, copy trading, social/community features, payments.
