# Project context

# Mealiez Platform Blueprint (Context for Claude)

See content summarized below.

## Vision
Mealiez is a Sales-Driven Operational SaaS combining a consumer marketplace, online ordering, and an operational ERP.

## Components
- mealiez.in: Marketing
- order.mealiez.in (mealiez-ordering): Marketplace, auth, cart, checkout, orders, subscriptions, consumer APIs.
- app.mealiez.in (mealiez-saas): ERP, inventory, attendance, CRM, analytics, online ordering dashboard.

## Architecture
- Keep existing ERP.
- Clone ERP only where needed.
- Build marketplace separately.
- Use HTTP APIs exposed by order.mealiez.in.
- Example: app.mealiez.in calls https://order.mealiez.in/api/v1/orders.
- No NestJS for MVP; preserve API contracts for future migration.

## Auth
Single Supabase Auth identity. Membership is tenant-specific.

## User Flows
Student: Register -> Marketplace -> Subscribe -> Continue Marketplace -> My Mess -> SSO -> Member Dashboard.
Mess Owner: Register -> Register Mess -> SaaS Plan -> Tenant -> Redirect to Admin Dashboard.

## Database
Shared database for order.mealiez.in and app.mealiez.in. Enterprise uses dedicated DBs later.

## Principles
Marketplace drives sales. ERP manages operations. No duplicate ERP in marketplace. One identity. Stable HTTP APIs.

## Claude Instructions
Use this as the source of truth for PRD, SRS, API Contracts, User Flow, and Architecture. Do not redesign the architecture.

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

