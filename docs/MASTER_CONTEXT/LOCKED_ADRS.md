## 0. Executive implementation contract

### 0.1 Binding decisions

| ADR | Locked decision | Implementation consequence |
|---|---|---|
| ADR-001 | **Two independent repositories** (`mealiez-saas`, `mealiez-online-ordering`) | Separate builds and deployments, shared versioned HTTP contract |
| ADR-002 | **One Supabase project per environment** | Both apps in dev use the **same DEV project**, both apps in prod use the **same PROD project**; never point dev at prod |
| ADR-003 | **V2 database-driven authorization** | `auth.users` identity, global `profiles`, tenant `tenant_users`, DB permissions, separate `platform_admins` |
| ADR-004 | **Identity ≠ tenant membership ≠ paid entitlement** | Consumer can order without joining; paid subscription grants an entitlement; ERP employment is independent |
| ADR-005 | **Commerce API is single commerce authority** | `order.mealiez.in/api/v1` owns menus, carts, checkout, orders, subscriptions, payments; ERP uses SDK only |
| ADR-006 | **Next.js Route Handlers for v1** | Domain services and repositories organized for future extraction; NestJS deferred |
| ADR-007 | **Razorpay Payment Gateway** | Razorpay Standard Checkout, server-created Razorpay Orders, verified callbacks/webhooks, reconciliation |
| ADR-008 | **Payments in first rollout** | Real gateway checkout and refunds; wallets, coupons, credit systems, loyalty deferred |
| ADR-009 | **Core ordering before kitchen/inventory coupling** | Menu-level available quantities + staff status management now; recipe deduction, forecasting, attendance synergy later |
| ADR-010 | **Separate online-ordering feature gate per tenant** | New checkout blocked if disabled; existing paid/in-flight orders remain accessible to staff |
| ADR-011 | **Gateway event truth** | Browser callback is never sufficient to mark payment captured or grant entitlement |
| ADR-012 | **Contract-first parallel execution** | OpenAPI schema, database migration ownership, identity contract and UI fixtures defined before parallel teams diverge |
| ADR-013 | **One active paid consumer meal subscription initially** | Partial unique constraint on active subscription per user; operational tenant membership supports many |
| ADR-014 | **Avoid service-role for ordinary Commerce requests** | Caller-scoped RLS access; narrowly privileged, auditable transaction functions and webhook worker |
| ADR-015 | **Protected migration and rollout** | No destructive ERP table rewrite, backfill + shadow authorization, staging rehearsal, pilot tenant, gradual launch |

### 0.2 Success criterion for Phase-1 launch

A new visitor from the Mealiez marketing site can register/login, browse listed messes, choose a menu, purchase a single-mess order through Razorpay, and see a confirmed order **only after payment capture is verified**. The mess staff can receive, prepare and complete it inside the **existing Mealiez SaaS ERP** using the Commerce API. The same consumer can pay for one meal-subscription plan, receive an entitlement, and enter the pre-existing member dashboard (subject to allowed access policies). Existing ERP clients and historical QR/attendance/inventory records remain functional. A nonmember consumer may place a one-off order without receiving ERP tenant permissions.

### 0.3 Environment and hostname map

| Surface | Production hostname | Proposed development hostname | Ownership |
|---|---|---|---|
| Marketing website | `mealiez.in` / `www.mealiez.in` (verify canonical site) | `dev.mealiez.in` or isolated preview | Marketing project, **not** commerce authority |
| Consumer marketplace + commerce backend | `order.mealiez.in` | `dev-order.mealiez.in` | `mealiez-online-ordering` |
| ERP | `app.mealiez.in` (target; audit also reports historical `portal.mealiez.in`) | `dev-app.mealiez.in` | `mealiez-saas` |
| Central auth entry (optional future) | `auth.mealiez.in` | `dev-auth.mealiez.in` | Only if chosen after SSO proof of concept |
| Shared backend | PROD Supabase URL | **Different DEV Supabase URL/project ref** | One backend per environment |
| Razorpay | Live credentials + webhook | Test credentials + **separate** DEV webhook | Commerce server only |

**Domain change gate:** Audit current URLs, OAuth redirect allowlist, PWA manifest, Capacitor `server.url`, service-worker scope, old invite links, email templates, `APP_URL`, CORS, Netlify redirects and cookie names before migrating from `portal.mealiez.in` to `app.mealiez.in`. Maintain controlled redirects; do not silently break installed native wrappers.

### 0.4 System topology

```mermaid
flowchart TB
  M[Marketing site: mealiez.in] -->|Sign in / Order food| C[Consumer UI: order.mealiez.in]
  M -->|Business owner CTA| O[Owner onboarding / shared login]
  O --> E[Existing ERP: app.mealiez.in]
  C --> A[Commerce API: /api/v1]
  E --> S[services/commerce.ts - server-side SDK]
  S --> A
  C --> AU[Supabase Auth - one identity]
  E --> AU
  A --> AU
  A --> DB[(Shared Supabase Postgres / V2 RLS)]
  E -->|Existing operational services| DB
  A --> ST[Supabase Storage]
  A --> RP[Razorpay Orders / Payment / Refund APIs]
  RP -->|Signed webhook| W[Webhook inbox + settlement worker]
  W --> DB
  DB --> N[Notification outbox]
  N --> RE[Resend / in-app notifications]
```

**Important nuance:** “ERP accesses commerce only through the API” applies to commerce-domain functionality. ERP continues direct database access to its existing operational domain using reviewed V2 policies. Marketing has no privileged database access. This is a **modular monolith distributed across two Next.js deployments**, not microservices.

---

## 1. Baseline audit and compatibility inventory

The July 2026 codebase audit describes Next.js 14.2.15, React 18, TypeScript 5, Tailwind/shadcn, Supabase Auth/PostgreSQL/Storage/Realtime, Netlify, Resend, a web dashboard, a mobile PWA, a Capacitor wrapper, and legacy JWT tenant claims. The V2 specification describes a **planned replacement**, not proof that a migration is deployed. Verify current code and DB before modifying them.

### 1.1 Mandatory baseline capture (`BL-*`)

| ID | Inspect | Deliverable |
|---|---|---|
| BL-01 | Git HEAD, branch, lockfile, Node version, build config, Netlify and Capacitor versions | Reproducible production revision tag + dependency inventory |
| BL-02 | Current canonical ERP hostname + redirects / callback URLs | Domain inventory and redirect map |
| BL-03 | Actual `public.users` (`id`,`auth_id`,`tenant_id`,`role`,`branch_id`, constraints) | Legacy identity mapping SQL report |
| BL-04 | Actual auth metadata, `get_tenant_id`, `get_user_role`, `is_super_admin`, `get_user_role_rank` | Auth V1/V2 inventory |
| BL-05 | Existing RLS for **all** ERP tables, functions and grants | RLS access matrix + regression snapshot |
| BL-06 | Existing 54+ migration files, applied `supabase_migrations` ledger | Migration baseline and drift report |
| BL-07 | Existing tenant features, onboarding and invite RPCs | Feature/onboarding impact map |
| BL-08 | Current workers/branches/channels attendance QR scanning, scheduled jobs | DHD-like enterprise regression baseline |
| BL-09 | Storage buckets, object paths, Edge Functions, cron, `pg_net`, external outbound requests | Operational side-effect inventory |
| BL-10 | Current Supabase plan/backup mode, Razorpay account availability | Environment provisioning feasibility |
| BL-11 | Production data classification and retention policy | Sanitization / access protocol |
| BL-12 | Marketing site repository/platform, CTA links and existing login | Entry-point integration specification |

### 1.2 Non-negotiable invariants

1. Existing public ERP user ID (`public.users.id`) is preserved for attendance and reporting foreign keys; it is **not** assumed equal to Supabase `auth.users.id`.
2. All new global commerce/customer identity foreign keys reference `auth.users.id` unless explicitly stated otherwise.
3. `tenant_users` membership enforces operational roles; customer ownership grants access to *their own* carts/orders without a tenant membership.
4. A `member` tenant association can represent enterprise-issued access unrelated to a paid consumer subscription.
5. A subscription grant must never overwrite/revoke an independently granted admin/manager/enterprise membership.
6. Razorpay webhooks have no end-user session; route signature verification and narrow privileged writes are distinct from customer API authorization.
7. Code and migrations in **both** repositories must always target the same environment; staging apps must never contact live payment, PROD Supabase or live email recipients.
8. User consent, security/privacy and valid commercial onboarding must precede using restored production information in development.

---

