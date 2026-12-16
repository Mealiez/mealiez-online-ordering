# Mealiez Online Ordering (`order.mealiez.in`)

Consumer marketplace, ordering frontend, and versioned Commerce API (`/api/v1/*`) for the Mealiez platform.

> **Repository Recovery Baseline:** Phase `01` containment (`01.01`–`01.09`) implemented through baseline commit `27770bf8b5ef6e50d023ad931eb90e1ddf6a5749` on branch `developement`.
> **Build Status Warning:** `npm run build` / `npx next build` currently **FAILS (exit 1)** on static prerendering of two pre-existing pages (`/change-password` and `/checkout`). Do **not** assume a green production build until those baseline defects are resolved in later phases (see [Known Blockers and Baseline Defects](#known-blockers-and-baseline-defects)).

---

## Architecture Overview

Per [docs/MASTER_CONTEXT/LOCKED_ADRS.md](docs/MASTER_CONTEXT/LOCKED_ADRS.md), Mealiez is a modular monolith distributed across separate deployments sharing one Supabase project per environment:

| Surface | Production Hostname | DEV Hostname | Repository | Responsibility |
|---|---|---|---|---|
| Marketing site | `mealiez.in` | `dev.mealiez.in` | Marketing repo | Public landing & CTAs (no commerce DB authority) |
| Consumer Marketplace & Commerce API | `order.mealiez.in` | `dev-order.mealiez.in` | **`mealiez-online-ordering`** (this repo) | Marketplace, auth/onboarding entry, cart, checkout, orders, subscriptions, `/api/v1/*` |
| Operational ERP | `app.mealiez.in` | `dev-app.mealiez.in` | `mealiez-saas` | Attendance, QR, inventory, branches, staff order fulfillment via Commerce SDK |

### Key Locked Invariants (ADR-001..ADR-015)

- **Identity vs Membership vs Entitlement (`ADR-003`, `ADR-004`):** Supabase `auth.users` identity, operational `tenant_users` membership, and paid consumer subscriptions are distinct. Existing `public.users.id` and `auth_id` mappings are preserved for ERP compatibility.
- **Commerce API Authority (`ADR-005`, `ADR-006`):** Next.js Route Handlers under `app/api/v1/*` own commerce state; NestJS is deferred.
- **Payment Truth (`ADR-007`, `ADR-011`):** Razorpay Orders API + verified webhook capture are required before marking orders paid or activating entitlements. Browser callbacks and mock success paths are disabled (`503 PAYMENT_GATEWAY_UNAVAILABLE` via `lib/commerce/checkout-gate.ts`).
- **Deferred Scope (`ADR-008`, `ADR-009`):** Wallets, coupons, loyalty, ratings/reviews, and kitchen inventory coupling are deferred. Deferred API mutations reject with `403 FEATURE_DISABLED` (`lib/commerce/deferred-features.ts`), coupon discounts evaluate to `0` (`lib/commerce/pricing.ts`), and historical tables are preserved read-only.
- **Caller-Scoped Access (`ADR-014`):** Ordinary Commerce requests must use caller-scoped JWT/RLS rather than `SUPABASE_SERVICE_ROLE_KEY`.

---

## Prerequisites and Toolchain

Observed baseline environment:

- **Node.js:** `v22.21.0`
- **Package Manager:** `npm` (`11.7.0`, `package-lock.json` `lockfileVersion: 3`)
- **Framework:** Next.js `14.2.15`, React `18`, TypeScript `5`, Tailwind CSS `3.4.1`

Install locked dependencies:

```bash
npm ci
```

---

## Safe DEV Setup (No PROD Credentials Required)

Never connect local development or tests to PROD Supabase, live Razorpay keys, or live production email recipients.

1. Create `.env.local` (gitignored) using **DEV / local Supabase** or synthetic placeholder values for offline typecheck/lint/unit tests.
2. Required and optional environment variable **names** referenced by the codebase:

| Variable Name | Scope | Purpose / Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public / Server | DEV or local Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public / Server | Used by `lib/supabase/{client,server,middleware}.ts` (set to DEV anon/publishable key) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public / Server | Used by `app/api/v1/*` and marketplace server fetches (set to the same DEV anon key) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only | Used by privileged auth/webhook routes (`payments/webhook` and legacy handlers pending Phase 03/05 RLS migration) |
| `SUPABASE_SECRET_KEY` | Server-only | Used by `lib/supabase/admin.ts` (`createAdminClient`) |
| `WEBHOOK_SIGNING_KEY` | Server-only | Razorpay webhook HMAC signing secret (DEV webhook only) |
| `NEXT_PUBLIC_APP_URL` | Public / Server | Local/DEV origin, e.g. `http://localhost:3000` |
| `APP_MEALIEZ_URL` | Server-only | ERP origin for CORS allowlist in production (`lib/api/middleware.ts`) |
| `AUTH_COOKIE_DOMAIN` | Server / Auth | Cross-subdomain cookie domain (when configured in DEV/staging) |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Public | Razorpay test key ID (Phase 08 sandbox only) |
| `PAYMENT_PROVIDER_SECRET` | Server-only | Razorpay test key secret (Phase 08 sandbox only) |
| `REDIS_URL` | Server-only | Optional Redis URL for distributed rate limiting (`lib/api/middleware.ts`; falls back to in-memory store when unset) |
| `RESEND_API_KEY` | Server-only | Resend API key for transactional email (`lib/email/resend.ts`; Phase 12 sandbox/allowlist only) |
| `EMAIL_FROM` | Server-only | Sender address for Resend OTP/invite templates |
| `NEXT_PUBLIC_APP_VERSION` / `VERCEL_GIT_COMMIT_SHA` | Build-only | Optional version string injected into `public/sw.js` by `scripts/inject-version.js` |

> **Offline / Credential-Free Reproduction:** A fresh developer can run `npm ci`, `npx --no-install tsc --noEmit`, `npm run lint`, and all isolated `node --test` suites without any PROD or live DEV credentials.

---

## Safe Verification Commands

Inspect `package.json` scripts (`dev`, `build`, `start`, `lint`):

```bash
# 1. Start local development server (http://localhost:3000)
npm run dev

# 2. Blocking TypeScript check (next.config.mjs ignores TS errors during build, so run explicitly)
npx --no-install tsc --noEmit

# 3. Blocking ESLint check (next.config.mjs ignores lint during build, so run explicitly)
npm run lint

# 4. Run isolated Node unit/regression tests (Phase 01 suites; no npm test script yet)
# Compile tests + API handlers to a temp directory outside the repo, then run with react-server condition:
npx --no-install tsc --noEmit false --module commonjs --moduleResolution node --target es2022 --esModuleInterop --skipLibCheck --rootDir . --outDir .next/test-out lib/auth/__tests__/platform-admin.test.ts lib/commerce/__tests__/checkout-gate.test.ts lib/commerce/__tests__/deferred-features.test.ts lib/commerce/__tests__/cleanup-regression.test.ts lib/commerce/__tests__/baseline-docs.test.ts
NODE_PATH=./node_modules node --conditions=react-server --test .next/test-out/lib/auth/__tests__/platform-admin.test.js .next/test-out/lib/commerce/__tests__/checkout-gate.test.js
```

> **Build Side-Effect Warning:** `npm run build` executes `node scripts/inject-version.js && next build`, which overwrites the `CACHE_VERSION` line in tracked `public/sw.js`. To test Next.js compilation without dirtying `public/sw.js`, run `npx --no-install next build` directly (and expect exit `1` until the two baseline prerender blockers below are fixed).

---

## Phase 01 Containment Summary

- `01.01`–`01.05`: Captured baseline inventory, ADR/SRS traceability, branch state, build failures, and inherited ERP usage graph.
- `01.06`: Replaced mutable `user_metadata` super-admin checks with fail-closed `platform_admins` DB verification (`lib/auth/platform-admin.ts`, `lib/auth/session.ts`).
- `01.07`: Gated `POST /api/v1/checkout` and `POST /api/v1/payments` to `503 PAYMENT_GATEWAY_UNAVAILABLE`, failed-closed `razorpayAdapter`, and removed `localStorage` mock payment confirmations.
- `01.08`: Disabled deferred wallet, coupon, and review mutations (`403 FEATURE_DISABLED`), forced coupon discounts to `0`, removed hidden `GET /api/v1/wallet` inserts, and hid deferred UI navigation/controls while preserving historical DB tables.
- `01.09`: Removed generated `structure.txt` (added to `.gitignore`) and 8 unused inherited ERP source files; verified tracked files with a redacted secret scan.
- `01.10`: Replaced generic starter `README.md` with accurate setup, architecture, env inventory, and known baseline blockers.

---

## Known Blockers and Baseline Defects

1. **`next build` fails static prerendering (exit 1, from `01.04`):**
   - `/change-password` (`app/(auth)/change-password/page.tsx`) throws `Missing Supabase configuration` when `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` is absent at build time.
   - `/checkout` (`app/(consumer)/checkout/page.tsx`) fails static export with `useSearchParams() should be wrapped in a suspense boundary`.
2. **Build ignores type/lint errors (`next.config.mjs`):** `eslint.ignoreDuringBuilds: true` and `typescript.ignoreBuildErrors: true` are set; always run `tsc --noEmit` and `npm run lint` separately. Additionally, `.eslintrc.json` disables 5 rules (`no-unused-vars`, `no-explicit-any`, `no-img-element`, `exhaustive-deps`, `no-unescaped-entities`).
3. **Auth & onboarding placeholders (`01.05`, Phase 04):**
   - `app/(auth)/login/LoginForm.tsx` and `RegisterForm.tsx` are UI placeholders.
   - `change-password`, `forgot-password`, and `reset-password` call unimplemented `/api/auth/*` routes.
4. **Legacy PWA / Capacitor artifacts (`01.05`, Phase 12):**
   - `public/sw.js` and `public/manifest.json` reference legacy `/m/*` routes.
   - `capacitor.config.ts` points at `https://portal.mealiez.in/`, and unused native/QR packages remain in `package.json` pending formal dependency pruning.
5. **Missing `package.json` `test` script:** Unit tests currently run via `tsc` + `node --conditions=react-server --test` (until Vitest/Jest is configured in Phase 05/13).
6. **Live Supabase & Razorpay integration:** Isolated DEV database provisioning, V2 identity/RLS schema (`profiles`, `tenant_users`, `platform_admins`), and Razorpay sandbox integration begin in Phases `02`, `03`, and `08`.

---

## Authoritative Project Documentation

- [docs/MASTER_CONTEXT/LOCKED_ADRS.md](docs/MASTER_CONTEXT/LOCKED_ADRS.md) — Executive implementation contract & ADR-001..015
- [docs/MASTER_CONTEXT/MASTER_DEVELOPMENT_PLAN.md](docs/MASTER_CONTEXT/MASTER_DEVELOPMENT_PLAN.md) — 13-phase execution roadmap
- [docs/MASTER_CONTEXT/DEVELOPMENT_PROGRESS.csv](docs/MASTER_CONTEXT/DEVELOPMENT_PROGRESS.csv) — Task status & acceptance evidence tracker
- [docs/MASTER_CONTEXT/QUALITY_GATES.md](docs/MASTER_CONTEXT/QUALITY_GATES.md) — CI, security, payment, and release gates
- [docs/MASTER_CONTEXT/GEMINI_DEVELOPMENT_RULES.md](docs/MASTER_CONTEXT/GEMINI_DEVELOPMENT_RULES.md) — Non-negotiable engineering rules
- [docs/REFERENCE_DOCUMENTS/Mealiez_Online_Ordering_SRS_v3 (2).md](docs/REFERENCE_DOCUMENTS/Mealiez_Online_Ordering_SRS_v3%20(2).md) — Functional & non-functional requirements reference
